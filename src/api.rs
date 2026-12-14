use crate::{
    Result,
    host::*,
    lnbits::extension::{host as wit, utils_lnurl},
    model::*,
    parse,
};
use serde::Deserialize;
use serde_json::{Value, json};

pub fn list_wallets(_: Value) -> Result {
    Ok(json!(wallets()))
}
pub fn games(_: Value) -> Result {
    Ok(json!(list::<Game>("games", json!({}))?))
}
pub fn display(v: Value) -> Result {
    game(&v)?.public(now())
}
pub fn create_game(v: Value) -> Result {
    let config: Create = parse(v)?;
    let created_at = now();
    config.validate(&wallets(), created_at)?;
    ensure_job()?;
    let g = Game {
        id: id("game"),
        config,
        created_at,
        completed: false,
        block_hash: String::new(),
        support: Transfer::Ready.store(),
    };
    set("games", &g)?;
    Ok(json!(g))
}
pub fn players(v: Value) -> Result {
    let g = game(&v)?;
    let mut rows = Vec::new();
    for t in tickets(&g.id)?.iter().filter(|t| t.paid) {
        let transfer = Transfer::restore(&t.payout)?;
        let msat = if transfer.paid() { 0 } else { t.due(&g)? };
        rows.push(json!({"id":t.id,"ln_address":t.address,"buy_in":t.buy_in,"block_number":t.block_number,"late":t.late,"paid":transfer.paid(),"owed":msat as f64/1000.0,"owed_msat":msat,"payout":transfer}));
    }
    Ok(json!(rows))
}
pub fn delete_game(v: Value) -> Result {
    let g = game(&v)?;
    let all = tickets(&g.id)?;
    for t in &all {
        if !t.failed
            && (!g.completed
                || !t.paid
                || (t.due(&g)? > 0 && !Transfer::restore(&t.payout)?.paid()))
        {
            return Err("Resolve tickets and payments before deletion.");
        }
    }
    if !g.block_hash.is_empty()
        && g.config.tribute_msat() > 0
        && !Transfer::restore(&g.support)?.paid()
    {
        return Err("Unresolved tribute.");
    }
    for t in &all {
        remove("tickets", &t.id)?
    }
    remove("games", &g.id)?;
    Ok(Value::Null)
}

#[derive(Deserialize)]
struct Bet {
    buy_in: u64,
    block_number: u64,
    ln_address: String,
}
pub fn join(v: Value) -> Result {
    let g = game(&v)?;
    let bet: Bet = parse(v)?;
    let prize = g.validate_bet(now(), bet.block_number, bet.buy_in)?;
    let address = bet.ln_address.trim().to_ascii_lowercase();
    if address.len() > 254
        || address.contains([',', ' ', '/', '?', '#'])
        || address.split('@').count() != 2
        || address.starts_with('@')
        || address.ends_with('@')
    {
        return Err("Invalid Lightning address.");
    }
    let limits = utils_lnurl::resolve(&utils_lnurl::ResolveRequest {
        lnurl: address.clone(),
    });
    if limits.min_sendable_msat > prize || limits.max_sendable_msat < prize {
        return Err("Recipient cannot accept this prize.");
    }
    g.validate_bet(now(), bet.block_number, bet.buy_in)?;
    let (hash, pr, _) = invoice(
        &g.id,
        bet.buy_in,
        "sat",
        &format!("Numbers {}", g.config.name),
    )?;
    if exists("tickets", &hash) || exists("outgoing", &hash) {
        return Err("Duplicate invoice.");
    }
    let t = Ticket {
        id: hash,
        game: g.id,
        address,
        buy_in: bet.buy_in,
        block_number: bet.block_number,
        paid: false,
        failed: false,
        late: false,
        payout: Transfer::Ready.store(),
    };
    set("tickets", &t)?;
    Ok(json!({"payment_hash":t.id,"payment_request":pr}))
}

pub fn check(v: Value) -> Result {
    let g = game(&v)?;
    let mut t: Ticket = get("tickets", key(&v, "hash")?)?;
    settle(&g, &mut t)?;
    Ok(json!({"paid":t.paid,"failed":t.failed,"late":t.late}))
}
pub fn record_payment(v: Value) -> Result {
    let mut t: Ticket = get("tickets", key(&v, "paymentHash")?)?;
    let g: Game = get("games", &t.game)?;
    if v["extension"] != "hashlottery"
        || v["status"] != "success"
        || v["pending"] != false
        || v["amount"] != t.buy_in * 1000
        || v["walletId"] != g.config.wallet
        || v["extra"]["source_id"] != g.id
    {
        return Err("Unrelated payment event.");
    }
    settle(&g, &mut t)?;
    Ok(json!({"paid":t.paid,"late":t.late}))
}
pub fn draw(_: Value) -> Result {
    let mut processed = 0;
    for mut g in list::<Game>("games", json!({}))?
        .into_iter()
        .filter(|g| !g.completed)
    {
        let mut rows = tickets(&g.id)?;
        for t in rows.iter_mut().filter(|t| !t.paid && !t.failed).take(16) {
            settle(&g, t)?
        }
        if now() < g.config.closing_date {
            continue;
        }
        if g.block_hash.is_empty() {
            g.block_hash = latest()?;
            g.number()?;
            // Persist the selected block before any transfer. Resume using this
            // exact block even when the explorer has a newer response.
            set("games", &g)?;
        }
        let mut ready = 0;
        let mut unresolved = false;
        for t in &mut rows {
            if !t.paid && !t.failed {
                unresolved = true
            }
            let amount = t.due(&g)?;
            let current = Transfer::restore(&t.payout)?;
            if amount == 0 || t.late || current != Transfer::Ready {
                continue;
            }
            ready += 1;
            if ready > 4 {
                continue;
            }
            let recipient = t.address.clone();
            disburse(&g.id, &g.config.wallet, &recipient, amount, |state| {
                t.payout = state.store();
                set("tickets", t)
            })?;
        }
        if ready > 4 || unresolved {
            continue;
        }
        let tribute = g.config.tribute_msat();
        if tribute > 0 && Transfer::restore(&g.support)? == Transfer::Ready {
            disburse(
                &g.id.clone(),
                &g.config.wallet.clone(),
                "lnbits@nostr.com",
                tribute,
                |state| {
                    g.support = state.store();
                    set("games", &g)
                },
            )?;
        }
        g.completed = true;
        set("games", &g)?;
        processed += 1;
    }
    Ok(json!({"processed":processed}))
}

pub fn reconcile(v: Value) -> Result {
    let mut g = game(&v)?;
    let ticket = key(&v, "ticket")?;
    if ticket == "support" {
        let amount = g.config.tribute_msat();
        g.support = refresh(&g.config.wallet, amount, &g.support)?;
        set("games", &g)?;
    } else {
        let mut t: Ticket = get("tickets", ticket)?;
        let amount = t.due(&g)?;
        t.payout = refresh(&g.config.wallet, amount, &t.payout)?;
        set("tickets", &t)?;
    }
    players(v)
}

fn latest() -> Result<String> {
    let res = wit::http_request(&wit::HttpRequestOptions {
        method: "GET".into(),
        url: format!("{EXPLORER}/api/blocks"),
        headers: vec![],
        body: None,
    });
    if res.status_code != 200 {
        return Err("Could not retrieve block.");
    }
    let data: Value = serde_json::from_str(&res.body).map_err(|_| "Invalid block response.")?;
    let block = key(&data[0], "id")?;
    winning_number(block, 1)?;
    Ok(block.to_owned())
}
fn key<'a>(v: &'a Value, k: &str) -> Result<&'a str> {
    v[k].as_str()
        .filter(|s| !s.is_empty() && s.len() <= 128)
        .ok_or("Missing identifier.")
}
fn game(v: &Value) -> Result<Game> {
    get("games", key(v, "game")?)
}
fn tickets(game: &str) -> Result<Vec<Ticket>> {
    list("tickets", json!({"game":game}))
}
fn settle(g: &Game, t: &mut Ticket) -> Result<()> {
    if t.game != g.id {
        return Err("Unrelated ticket.");
    }
    if !t.paid && !t.failed {
        let inv = status(&t.id, &g.id);
        if t.update(
            inv.paid,
            inv.pending,
            inv.failed,
            inv.amount_msat,
            now() >= g.config.closing_date,
        )? {
            set("tickets", t)?
        }
    }
    Ok(())
}

fn disburse(
    game: &str,
    wallet: &str,
    address: &str,
    amount: u64,
    mut save: impl FnMut(Transfer) -> Result<()>,
) -> Result<()> {
    let Ok((pr, hash)) = offer(wallet, address, amount) else {
        // Record an explicit manual obligation if the endpoint or grant fails.
        return save(Transfer::Owed);
    };
    set("outgoing", &json!({"id":hash,"game":game}))?;
    let mut stage = Transfer::Submitted { hash };
    save(stage.clone())?;
    let result = wit::pay_invoice(&wit::PayInvoiceRequest {
        wallet_id: wallet.into(),
        payment_request: pr,
        max_sat: Some(amount.div_ceil(1000)),
        description: "Hash Lottery".into(),
        extra: vec![("game".into(), game.into())],
    });
    if let Some(returned) = result.payment_hash {
        stage.confirm(
            &returned,
            result.ok && result.success,
            result.pending,
            result.status.as_deref() == Some("failed"),
            result.amount_msat,
            amount,
        )?;
        save(stage)?;
    }
    Ok(())
}
fn refresh(wallet: &str, amount: u64, current: &str) -> Result<String> {
    let mut stage = Transfer::restore(current)?;
    let Transfer::Submitted { hash } = &stage else {
        return Err("No pending payment.");
    };
    let status = wit::refresh_payment(&wit::RefreshPaymentRequest {
        wallet_id: wallet.into(),
        checking_id: hash.clone(),
    });
    stage.confirm(
        &status.payment_hash,
        status.success,
        status.pending,
        status.status == "failed",
        status.amount_msat,
        amount,
    )?;
    Ok(stage.store())
}

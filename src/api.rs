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
    Ok(json!(DB.list::<Game>("games", json!({}))?))
}
pub fn display(v: Value) -> Result {
    game(&v)?.public(now())
}
pub fn create_game(v: Value) -> Result {
    let mut config: Create = parse(v)?;
    let created_at = now();
    config.validate(&wallets(), created_at)?;
    config.mempool = explorer_base(&config.mempool)?.to_owned();
    // Require a functioning, approved provider before selling any tickets.
    latest(&config.mempool)?;
    let g = Game {
        id: id("game"),
        config,
        created_at,
        completed: false,
        block_hash: String::new(),
        support: Transfer::Ready.store(),
    };
    schedule(&g.id)?;
    transaction(|tx| {
        if tx.exists("games", &g.id) {
            return Err("Duplicate game.");
        }
        tx.set("games", &g)
    })?;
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
    transaction(|tx| {
        let g: Game = tx.get("games", key(&v, "game")?)?;
        let all = tx.list::<Ticket>("tickets", json!({"game":g.id}))?;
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
            tx.remove("tickets", &t.id)?
        }
        tx.remove("games", &g.id)?;
        Ok(Value::Null)
    })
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
        g.invoice_expiry(now())?,
    )?;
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
    transaction(|tx| {
        if tx.exists("tickets", &t.id) || tx.exists("outgoing", &t.id) {
            return Err("Duplicate invoice.");
        }
        let current: Game = tx.get("games", &t.game)?;
        current.validate_bet(now(), t.block_number, t.buy_in)?;
        tx.set("tickets", &t)
    })?;
    Ok(
        json!({"payment_hash":t.id,"payment_request":pr,"address":t.address,"buy_in":t.buy_in,"block_number":t.block_number}),
    )
}

pub fn check(v: Value) -> Result {
    let g = game(&v)?;
    let mut t: Ticket = DB.get("tickets", key(&v, "hash")?)?;
    settle(&g, &mut t, None)?;
    Ok(json!({"paid":t.paid,"failed":t.failed,"late":t.late}))
}
pub fn record_payment(v: Value) -> Result {
    let mut t: Ticket = DB.get("tickets", key(&v, "paymentHash")?)?;
    let g: Game = DB.get("games", &t.game)?;
    if v["extension"] != "hashlottery"
        || v["status"] != "success"
        || v["pending"] != false
        || v["amount"] != t.buy_in * 1000
        || v["walletId"] != g.config.wallet
        || v["extra"]["source_id"] != g.id
    {
        return Err("Unrelated payment event.");
    }
    let recorded = g.payment_time(&v, &t, now());
    settle(&g, &mut t, recorded)?;
    Ok(json!({"paid":t.paid,"late":t.late}))
}
pub fn draw(v: Value) -> Result {
    let id = key(&v["data"], "game")?;
    let Some(mut g) = DB.find::<Game>("games", id)?.filter(|g| !g.completed) else {
        return Ok(json!({"processed":0}));
    };
    let mut rows = tickets(id)?;
    for t in rows.iter_mut().filter(|t| !t.paid && !t.failed).take(16) {
        settle(&g, t, None)?;
    }
    if now() < g.config.closing_date {
        return Ok(json!({"processed":0}));
    }
    if g.block_hash.is_empty() {
        // Fetch before opening the transaction. Recheck the still-undrawn
        // game under lock and commit this exact block before any transfer.
        let block = latest(&g.config.mempool)?;
        winning_number(&block, g.config.odds)?;
        transaction(|tx| tx.change("games", id, &mut g, |row| row.block_hash = block))?;
    }
    // A paid event can correct a late flag while the block request is in
    // flight. Use a fresh view after the outcome is locked.
    rows = tickets(id)?;
    let mut remaining = 4;
    for t in &mut rows {
        let amount = t.due(&g)?;
        if amount == 0 || t.late || Transfer::restore(&t.payout)? != Transfer::Ready {
            continue;
        }
        if remaining == 0 {
            return Ok(json!({"processed":0}));
        }
        remaining -= 1;
        let recipient = t.address.clone();
        let ticket_id = t.id.clone();
        disburse(id, &g.config.wallet, &recipient, amount, |tx, state| {
            tx.change("tickets", &ticket_id, t, |row| row.payout = state.store())
        })?;
    }
    if rows.iter().any(|t| !t.paid && !t.failed) {
        return Ok(json!({"processed":0}));
    }
    let tribute = g.config.tribute_msat();
    if tribute > 0 && Transfer::restore(&g.support)? == Transfer::Ready {
        disburse(
            id,
            &g.config.wallet.clone(),
            "lnbits@nostr.com",
            tribute,
            |tx, state| tx.change("games", id, &mut g, |row| row.support = state.store()),
        )?;
    }
    transaction(|tx| tx.change("games", id, &mut g, |row| row.completed = true))?;
    Ok(json!({"processed":1}))
}

pub fn reconcile(v: Value) -> Result {
    let mut g = game(&v)?;
    let ticket = key(&v, "ticket")?;
    if ticket == "support" {
        let amount = g.config.tribute_msat();
        let next = refresh(&g.config.wallet, amount, &g.support)?;
        transaction(|tx| tx.change("games", key(&v, "game")?, &mut g, |row| row.support = next))?;
    } else {
        let mut t: Ticket = DB.get("tickets", ticket)?;
        let amount = t.due(&g)?;
        let next = refresh(&g.config.wallet, amount, &t.payout)?;
        transaction(|tx| tx.change("tickets", ticket, &mut t, |row| row.payout = next))?;
    }
    players(v)
}

fn latest(explorer: &str) -> Result<String> {
    let res = wit::http_request(&wit::HttpRequestOptions {
        method: "GET".into(),
        url: format!("{}/api/blocks", explorer_base(explorer)?),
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
    DB.get("games", key(v, "game")?)
}
fn tickets(game: &str) -> Result<Vec<Ticket>> {
    DB.list("tickets", json!({"game":game}))
}
fn settle(g: &Game, t: &mut Ticket, recorded: Option<u64>) -> Result<()> {
    if t.game != g.id {
        return Err("Unrelated ticket.");
    }
    // A public poll may beat the paid-event queue. Correct a conservative late
    // classification only before the draw, never after the outcome is known.
    let timely = recorded.is_some_and(|time| time < g.config.closing_date);
    if t.failed || (t.paid && !(t.late && timely && g.block_hash.is_empty())) {
        return Ok(());
    }
    let inv = status(&t.id, &g.id);
    if !inv.paid && inv.pending && !inv.failed {
        return Ok(());
    }
    let late = recorded.unwrap_or_else(now) >= g.config.closing_date;
    transaction(|tx| {
        let mut row: Ticket = tx.get("tickets", &t.id)?;
        if row.game != g.id {
            return Err("Unrelated ticket.");
        }
        let game: Game = tx.get("games", &g.id)?;
        let locked = game.completed || !game.block_hash.is_empty();
        if row.paid && row.late && timely && !locked && row.payout == Transfer::Ready.store() {
            row.late = false;
            tx.set("tickets", &row)?;
        } else if row.update(
            inv.paid,
            inv.pending,
            inv.failed,
            inv.amount_msat,
            late || locked,
        )? {
            tx.set("tickets", &row)?;
        }
        *t = row;
        Ok(())
    })
}

fn disburse(
    game: &str,
    wallet: &str,
    address: &str,
    amount: u64,
    mut save: impl FnMut(&Storage, Transfer) -> Result<()>,
) -> Result<()> {
    let Ok((pr, hash)) = offer(wallet, address, amount) else {
        // Record an explicit manual obligation if the endpoint or grant fails.
        return transaction(|tx| save(tx, Transfer::Owed));
    };
    // Persist the claim and its unique outgoing reference together. A trap
    // after commit leaves a submitted obligation that only the owner can check.
    let mut stage = Transfer::Submitted { hash: hash.clone() };
    transaction(|tx| {
        if tx.exists("tickets", &hash) || tx.exists("outgoing", &hash) {
            return Err("Duplicate payment hash.");
        }
        tx.set("outgoing", &json!({"id":hash,"game":game}))?;
        save(tx, stage.clone())
    })?;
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
        transaction(|tx| save(tx, stage))?;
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

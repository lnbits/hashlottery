use crate::Result;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

pub const EXPLORER: &str = "https://mempool.space";
fn default_explorer() -> String {
    EXPLORER.to_owned()
}

// Allow a public HTTPS origin with an optional port and path prefix. LNbits
// checks the exact administrator grant and resolved addresses on each call.
pub fn explorer_base(input: &str) -> Result<&str> {
    let invalid =
        "Enter an approved public HTTPS explorer URL without credentials, queries or fragments.";
    let base = input.strip_suffix('/').unwrap_or(input);
    let mut parts = base.strip_prefix("https://").ok_or(invalid)?.split('/');
    let authority = parts.next().ok_or(invalid)?;
    if input.len() > 1024
        || parts.any(|part| {
            part.is_empty()
                || matches!(part, "." | "..")
                || !part
                    .bytes()
                    .all(|c| c.is_ascii_alphanumeric() || b"-_.~".contains(&c))
        })
    {
        return Err(invalid);
    }
    let (host, port) = match authority.rsplit_once(':') {
        Some((host, port)) if !authority.ends_with(']') => (host, Some(port)),
        _ => (authority, None),
    };
    if port.is_some_and(|p| {
        !p.bytes().all(|c| c.is_ascii_digit()) || p.parse::<u16>().unwrap_or(0) == 0
    }) {
        return Err(invalid);
    }
    if let Some(ip) = host.strip_prefix('[').and_then(|v| v.strip_suffix(']')) {
        let ip = ip.parse::<std::net::Ipv6Addr>().map_err(|_| invalid)?;
        if ip.is_loopback()
            || ip.is_unspecified()
            || ip.is_unique_local()
            || ip.is_unicast_link_local()
            || ip.is_multicast()
            || ip.to_ipv4_mapped().is_some()
        {
            return Err(invalid);
        }
    } else if let Ok(ip) = host.parse::<std::net::Ipv4Addr>() {
        if ip.is_private()
            || ip.is_loopback()
            || ip.is_link_local()
            || ip.is_unspecified()
            || ip.is_multicast()
            || ip.is_broadcast()
        {
            return Err(invalid);
        }
    } else if !host.contains('.')
        || host.len() > 253
        || host.to_ascii_lowercase().ends_with(".localhost")
        || !host
            .rsplit('.')
            .next()
            .is_some_and(|v| v.bytes().any(|b| b.is_ascii_alphabetic()))
        || host.split('.').any(|label| {
            label.is_empty()
                || label.len() > 63
                || label.starts_with('-')
                || label.ends_with('-')
                || !label
                    .bytes()
                    .all(|c| c.is_ascii_alphanumeric() || c == b'-')
        })
    {
        return Err(invalid);
    }
    Ok(base)
}

#[derive(Serialize, Deserialize, PartialEq, Eq)]
pub struct Create {
    pub wallet: String,
    pub name: String,
    pub buy_in_max: u64,
    pub closing_date: u64,
    pub haircut: u8,
    pub odds: u64,
    #[serde(default = "default_explorer")]
    pub mempool: String,
}
impl Create {
    pub fn validate(&self, wallets: &[Value], now: u64) -> Result<()> {
        if !wallets.iter().any(|w| w["value"] == self.wallet) {
            return Err("Select an owned Lightning wallet.");
        }
        if self.name.trim().is_empty() || self.name.len() > 128 {
            return Err("Provide a game name of at most 128 bytes.");
        }
        if self.closing_date <= now.saturating_add(1800) || self.closing_date > 253402300799 {
            return Err("Schedule the game more than 30 minutes ahead.");
        }
        explorer_base(&self.mempool)?;
        self.prize_msat(self.buy_in_max)?;
        Ok(())
    }
    pub fn prize_msat(&self, buy_in: u64) -> Result<u64> {
        if self.haircut > 50
            || !(1..=10_000_000).contains(&self.odds)
            || buy_in == 0
            || buy_in > self.buy_in_max
        {
            return Err("Check buy-in, haircut and odds.");
        }
        let gross = buy_in
            .checked_mul(self.odds)
            .filter(|n| *n <= 2_100_000_000_000_000)
            .ok_or("Prize exceeds safe limits.")?;
        Ok(gross * (100 - u64::from(self.haircut)) * 10)
    }
    pub fn tribute_msat(&self) -> u64 {
        // Preserve Numberlottery's calculation from the fee percentage.
        u64::from(self.haircut) * 2 / 100 * 1000
    }
}

#[derive(Serialize, Deserialize, PartialEq, Eq)]
pub struct Game {
    pub id: String,
    #[serde(flatten)]
    pub config: Create,
    pub created_at: u64,
    pub completed: bool,
    pub block_hash: String,
    pub support: String,
}
impl Game {
    pub fn invoice_expiry(&self, now: u64) -> Result<u32> {
        if self.closing(now) {
            return Err("Entries closed.");
        }
        // Never issue an invoice with a lifetime beyond the game's remaining window.
        Ok((self.config.closing_date - now).min(7 * 24 * 3600) as u32)
    }

    pub fn payment_time(&self, event: &Value, ticket: &Ticket, observed: u64) -> Option<u64> {
        // Only use the host's nested settled payment. The invoice creation time
        // and any timestamps supplied via request metadata are not evidence.
        let p = &event["payment"];
        if p["payment_hash"] != ticket.id
            || p["wallet_id"] != self.config.wallet
            || p["status"] != "success"
            || p["amount"] != event["amount"]
        {
            return None;
        }
        let updated = chrono::DateTime::parse_from_rfc3339(p["updated_at"].as_str()?).ok()?;
        let seconds = u64::try_from(updated.timestamp()).ok()?;
        (self.created_at..=observed)
            .contains(&seconds)
            .then_some(seconds)
    }

    pub fn number(&self) -> Result<u64> {
        winning_number(&self.block_hash, self.config.odds)
    }
    pub fn closing(&self, now: u64) -> bool {
        self.completed || now.saturating_add(1800) >= self.config.closing_date
    }
    pub fn public(&self, now: u64) -> Result<Value> {
        let number = if self.block_hash.is_empty() {
            None
        } else {
            Some(self.number()?)
        };
        Ok(
            json!({"id":self.id,"name":self.config.name,"buy_in_max":self.config.buy_in_max,"odds":self.config.odds,"haircut":self.config.haircut,"closing_date":self.config.closing_date,"closing":self.closing(now),"completed":self.completed,"block_hash":self.block_hash,"block_number":number}),
        )
    }
    pub fn validate_bet(&self, now: u64, guess: u64, buy_in: u64) -> Result<u64> {
        if self.closing(now) {
            return Err("No more entries during the last 30 minutes.");
        }
        if guess >= self.config.odds {
            return Err("Number outside the allowed range.");
        }
        self.config.prize_msat(buy_in)
    }
}

pub fn winning_number(hash: &str, odds: u64) -> Result<u64> {
    if hash.len() != 64
        || !hash.bytes().all(|b| b.is_ascii_hexdigit())
        || !(1..=10_000_000).contains(&odds)
    {
        return Err("Invalid block or odds.");
    }
    u64::from_str_radix(&hash[58..], 16)
        .map(|n| n % odds)
        .map_err(|_| "Invalid block hash.")
}

#[derive(Serialize, Deserialize, PartialEq, Eq)]
pub struct Ticket {
    pub id: String,
    pub game: String,
    pub address: String,
    pub buy_in: u64,
    pub block_number: u64,
    pub paid: bool,
    pub failed: bool,
    pub late: bool,
    pub payout: String,
}
impl Ticket {
    pub fn update(
        &mut self,
        paid: bool,
        pending: bool,
        failed: bool,
        msat: i64,
        late: bool,
    ) -> Result<bool> {
        if self.paid || self.failed || (!paid && pending && !failed) {
            return Ok(false);
        }
        if failed && !pending && !paid {
            self.failed = true;
            return Ok(true);
        }
        if !paid
            || pending
            || failed
            || msat <= 0
            || Some(msat as u64) != self.buy_in.checked_mul(1000)
        {
            return Err("Inconsistent settlement.");
        }
        self.paid = true;
        // A payment observed after closing cannot select an already known winner.
        // Preserve the organizer's refund obligation in the player list.
        self.late = late;
        Ok(true)
    }
    pub fn due(&self, game: &Game) -> Result<u64> {
        if self.game != game.id {
            return Err("Unrelated game.");
        }
        if !self.paid {
            return Ok(0);
        }
        if self.late {
            return Ok(self.buy_in * 1000);
        }
        if game.block_hash.is_empty() || game.number()? != self.block_number {
            return Ok(0);
        }
        game.config.prize_msat(self.buy_in)
    }
}
#[derive(Serialize, Deserialize, PartialEq, Eq, Clone, Debug)]
#[serde(rename_all = "snake_case")]
pub enum Transfer {
    Ready,
    Owed,
    Submitted { hash: String },
    Paid { hash: String },
    Failed { hash: String },
}
impl Transfer {
    pub fn confirm(
        &mut self,
        hash: &str,
        success: bool,
        pending: bool,
        failed: bool,
        amount_msat: u64,
        expected_msat: u64,
    ) -> Result<()> {
        let Self::Submitted { hash: original } = self else {
            return Err("Payout is not awaiting reconciliation.");
        };
        if original != hash || expected_msat != amount_msat {
            return Err("Unrelated payout.");
        }
        if success && !pending && !failed {
            *self = Self::Paid { hash: hash.into() };
        }
        if failed && !pending && !success {
            *self = Self::Failed { hash: hash.into() };
        }
        Ok(())
    }
}

impl Transfer {
    pub fn restore(value: &str) -> Result<Self> {
        serde_json::from_str(value).map_err(|_| "Invalid payout state.")
    }
    pub fn store(&self) -> String {
        json!(self).to_string()
    }
    pub fn paid(&self) -> bool {
        matches!(self, Self::Paid { .. })
    }
}

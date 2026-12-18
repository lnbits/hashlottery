use crate::{model::*, parse};
use serde_json::json;
fn game() -> Game {
    Game {
        id: "one".into(),
        config: Create {
            wallet: "alice".into(),
            name: "Draw".into(),
            buy_in_max: 100,
            closing_date: 5000,
            haircut: 5,
            odds: 10,
            mempool: EXPLORER.into(),
        },
        created_at: 500,
        block_hash: "0".repeat(63) + "a",
        completed: false,
        support: Transfer::Ready.store(),
    }
}
fn ticket() -> Ticket {
    Ticket {
        id: "h".into(),
        game: "one".into(),
        address: "player@example.org".into(),
        buy_in: 50,
        block_number: 0,
        paid: false,
        failed: false,
        late: false,
        payout: Transfer::Ready.store(),
    }
}
#[test]
fn game_validation() {
    let mut g = game().config;
    let wallet = [json!({"value":"alice"})];
    assert!(g.validate(&wallet, 10).is_ok());
    assert!(g.validate(&[], 10).is_err());
    assert!(g.validate(&wallet, 3200).is_err());
    g.mempool = "http://invalid.example".into();
    assert!(g.validate(&wallet, 100).is_err());
    g.mempool = EXPLORER.into();
    g.haircut = 51;
    assert!(g.validate(&wallet, 100).is_err());
    g.haircut = 50;
    g.odds = 10_000_001;
    assert!(g.validate(&wallet, 100).is_err());
}
#[test]
fn bet_boundaries() {
    let g = game();
    assert!(g.validate_bet(3200, 0, 10).is_err());
    assert!(g.validate_bet(3199, 9, 100).is_ok());
    assert!(g.validate_bet(3199, 10, 100).is_err());
    assert!(g.validate_bet(3000, 0, 101).is_err());
    assert!(g.validate_bet(3000, 0, 0).is_err());
}
#[test]
fn use_last_six_hex_digits() {
    assert_eq!(winning_number(&("f".repeat(58) + "00000b"), 10), Ok(1));
    assert_eq!(winning_number(&"F".repeat(64), 1000), Ok(215));
    assert!(winning_number(&"z".repeat(64), 10).is_err());
    assert!(winning_number("00", 100).is_err());
    assert!(winning_number(&"f".repeat(64), 0).is_err());
}
#[test]
fn prize_preserves_fractional_sats() {
    let mut g = game().config;
    assert_eq!(g.prize_msat(1), Ok(9500));
    assert_eq!(g.tribute_msat(), 0);
    g.haircut = 50;
    assert_eq!(g.tribute_msat(), 1000);
    g.buy_in_max = u64::MAX;
    assert!(g.prize_msat(u64::MAX).is_err());
}
#[test]
fn settlements_and_replays() {
    let mut t = ticket();
    let g = game();
    assert!(!t.update(false, true, false, 50000, false).unwrap());
    assert!(t.update(true, false, false, 50001, false).is_err());
    assert_eq!(t.due(&g), Ok(0));
    assert!(t.update(true, false, false, 50000, false).unwrap());
    assert!(!t.update(true, false, false, 50000, true).unwrap());
    assert_eq!(t.due(&g), Ok(475000));
    t.block_number = 2;
    assert_eq!(t.due(&g), Ok(0));
    t.game = "other".into();
    assert!(t.due(&g).is_err());
}
#[test]
fn late_entries_are_refundable_not_winners() {
    let mut t = ticket();
    t.update(true, false, false, 50000, true).unwrap();
    assert_eq!(t.due(&game()), Ok(50000));
    assert!(t.late)
}
#[test]
fn pending_transfer_survives_restart() {
    let stage = Transfer::Submitted { hash: "h".into() };
    let mut s = Transfer::restore(&stage.store()).unwrap();
    assert!(s.confirm("z", true, false, false, 9500, 9500).is_err());
    assert!(s.confirm("h", true, false, false, 9000, 9500).is_err());
    s.confirm("h", false, true, false, 9500, 9500).unwrap();
    assert_eq!(s, stage);
    s.confirm("h", true, false, false, 9500, 9500).unwrap();
    assert!(s.paid());
    assert!(s.confirm("h", true, false, false, 9500, 9500).is_err())
}
#[test]
fn failed_transfer_does_not_retry() {
    let mut s = Transfer::Submitted { hash: "h".into() };
    s.confirm("h", false, false, true, 1000, 1000).unwrap();
    assert!(matches!(s, Transfer::Failed { .. }));
}
#[test]
fn public_projection() {
    let g: Game = parse(json!(game())).unwrap();
    let details = g.public(100).unwrap();
    assert_eq!(details["block_number"], 0);
    assert!(details.get("wallet").is_none());
    assert!(details.get("support").is_none());
}

#[test]
fn public_https_explorer_with_prefix_and_port() {
    let custom = "https://explorer.example.org:8443/bitcoin";
    assert_eq!(explorer_base(&format!("{custom}/")), Ok(custom));
    assert_eq!(explorer_base(EXPLORER), Ok(EXPLORER));
    let mut raw = json!(game().config);
    raw.as_object_mut().unwrap().remove("mempool");
    assert_eq!(parse::<Create>(raw).unwrap().mempool, EXPLORER);
}

#[test]
fn invalid_explorer_addresses_are_rejected_before_fetching() {
    for input in [
        "",
        "http://example.org",
        "https://user:pass@example.org",
        "https://example.org?token=hello",
        "https://example.org/#key",
        "https://example.org/%2e%2e",
        "https://example.org:0",
        "https://example.org:65536",
        "https://localhost",
        "https://127.0.0.1",
        "https://10.1.1.1",
        "https://[::1]",
        "https://example.org/a/../b",
        "https://example.org//x",
        "https://sub.localhost",
        "https://*.example.org",
        r"https://example.org/\host",
        "https://example.org/section name",
    ] {
        assert!(explorer_base(input).is_err(), "{input}");
    }
}

#[test]
fn resolved_transfer_never_returns_to_ready_after_restart() {
    for stage in [
        Transfer::Paid { hash: "h".into() },
        Transfer::Failed { hash: "h".into() },
        Transfer::Owed,
    ] {
        let mut reloaded = Transfer::restore(&stage.store()).unwrap();
        assert_eq!(reloaded, stage);
        assert!(
            reloaded
                .confirm("h", true, false, false, 1000, 1000)
                .is_err()
        );
        assert_ne!(reloaded, Transfer::Ready);
    }
}

#[test]
fn invoice_expiry_tracks_draw_deadline_and_host_limit() {
    let mut g = game();
    assert_eq!(g.invoice_expiry(3199), Ok(1801));
    assert!(g.invoice_expiry(3200).is_err());
    g.config.closing_date = 900_000;
    assert_eq!(g.invoice_expiry(0), Ok(604_800));
}

#[test]
fn delayed_settlement_uses_matching_event_evidence() {
    let g = game();
    let t = ticket();
    let mut event = json!({"amount":50000,"payment":{"payment_hash":"h","wallet_id":"alice",
        "status":"success","amount":50000,"updated_at":"1970-01-01T01:23:19.999Z"}});
    assert_eq!(g.payment_time(&event, &t, 5005), Some(4999));
    assert_eq!(g.payment_time(&event, &t, 4998), None);
    event["payment"]["updated_at"] = json!("1970-01-01T01:23:20+00:00");
    assert_eq!(g.payment_time(&event, &t, 5005), Some(5000));
    event["payment"]["wallet_id"] = json!("wrong");
    assert_eq!(g.payment_time(&event, &t, 5005), None);
    assert_eq!(
        g.payment_time(
            &json!({"extra":{"updated_at":"1970-01-01T01:23:19Z"}}),
            &t,
            5005
        ),
        None
    );
}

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
    g.mempool = "https://invalid.example".into();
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

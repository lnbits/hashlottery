# Hash Lottery 0.1.0

A Rust WASM migration of [Numberlottery](https://github.com/lnbits/numberlottery) by arcbtc. Create timed games, share public Lightning ticket pages and pay winners based on the selected Bitcoin block hash.

The default explorer is mempool.space. Custom HTTPS explorers require an administrator-approved origin. Each game has a separate scheduled job. The extension records each payout claim and payment reference together before attempting payment. Approve an external background payment grant for the game wallet and check unresolved transfers in the player list.

Requires [LNbits dev 2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d](https://github.com/lnbits/lnbits/commit/2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d). Published v1.7.1 lacks the storage transaction and configurable HTTPS grant APIs. Download `hashlottery-0.1.0.zip` and verify it against `SHA256SUMS`. Fresh installations do not import Python data.

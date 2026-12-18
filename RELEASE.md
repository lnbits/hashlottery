## Unreleased

Ticket invoices now expire within the draw window, subject to the seven-day LNbits limit. Order of arrival between a status check and the settlement event can be reconciled before the draw locks. Requires [LNbits dev 8cb59c1](https://github.com/lnbits/lnbits/commit/8cb59c1d92a57280687e5729b7a15babe443eef2) with per-invoice expiry.

# Hash Lottery 0.1.1

A Rust WASM migration of [Numberlottery](https://github.com/lnbits/numberlottery) by arcbtc. Create timed games, share public Lightning ticket pages and pay winners based on the selected Bitcoin block hash.

The default explorer is mempool.space. Custom HTTPS explorers require an administrator-approved origin. Each game has a separate scheduled job. The extension records each payout claim and payment reference together before attempting payment. Approve an external background payment grant for the game wallet and check unresolved transfers in the player list.

This patch raises the minimum LNbits version to **1.8.0-rc1** for transactional draws and configurable HTTPS grants. Tested against core [b8e160f74](https://github.com/lnbits/lnbits/commit/b8e160f74de0118bc2e0e25f7b905000c059d0a8). Download `hashlottery-0.1.1.zip` and verify it against `SHA256SUMS`. Fresh installations do not import Python data.

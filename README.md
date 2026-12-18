# Hash Lottery

> This extension is a Rust WASM migration of the original [Numberlottery](https://github.com/lnbits/numberlottery) LNbits extension by arcbtc.

Run a timed numbers game based on a Bitcoin block hash. Players pick a number and buy tickets with Lightning. The organizer chooses the odds, fee, closing time, wallet and block explorer. A scheduled draw records the winning hash and pays each winner under a wallet grant.

## Installation and compatibility

**Unreleased cutoff changes require per-invoice expiry support.** Build from source using the instructions below. The published v0.1.1 package predates these changes. Verified against [LNbits core 8cb59c1d92a57280687e5729b7a15babe443eef2](https://github.com/lnbits/lnbits/commit/8cb59c1d92a57280687e5729b7a15babe443eef2). This extension uses core support for transactional draws and configurable HTTPS grants.

1. Download `hashlottery-0.1.1.zip` and `SHA256SUMS` from the [release](https://github.com/lnbits/hashlottery/releases/tag/v0.1.1). Run `sha256sum -c SHA256SUMS` in the same folder.
2. Extract the archive in the configured `LNBITS_WASM_EXTENSIONS_PATH` so it contains `hashlottery/config.json`. Restart LNbits. On an instance with a compatible extension registry, you can instead install using **Extensions** and review the permission list during installation.
3. Enable **Hash Lottery** for your user. The initial storage migration creates fresh tables and does not import Python data.

## Block explorer configuration

The default is `https://mempool.space`. To use another compatible provider, ask an instance administrator to open **Extensions → Installed → Manage → Extension Permissions → Connect to external websites**. Keep the default origin and add the exact HTTPS origin, including any nonstandard port, such as `https://explorer.example.org:8443`. Leave **Allow any public HTTPS destination** unchecked. Each approved origin is available to all users of the extension.

In **Create numbers game**, expand **mempool.space link** and enter the base URL, optionally with a path prefix such as `https://explorer.example.org:8443/bitcoin`. The extension appends `/api/blocks` and checks the first returned block before saving the game. Use a public host, an optional numeric port and simple path segments. Credentials, queries, fragments and redirects are unsupported. If the origin is later revoked or unavailable, the game waits for a successful lookup. It never silently switches providers.

## Game rules

Create a game, select the receiving and payout wallet and set the maximum buy-in, odds, fee (0–50%) and closing time. Approve an external background payment grant for the wallet. The cap applies to each payment, so ensure the wallet can fund multiple winners and their routing fees.

Players enter a stake, Lightning address and number from zero through odds minus one. The public page shows a Lightning invoice and confirms payment. Multiple players can choose the same number. New entries close 30 minutes before the draw.

Each game has its own user schedule, checked once a minute. The default grant permits ten simultaneous jobs. When you create a game, finished or deleted games’ enabled jobs can be reused. Paused jobs keep their slots.

The scheduled handler stores the latest Bitcoin block hash from the configured explorer at its first successful fetch after closing. The last six hexadecimal digits, interpreted as an integer modulo the odds, give the winning number. The provider and timing affect the result. The host cannot independently verify which block was current at a particular instant.

Each winner is owed the stake multiplied by the odds, less the percentage fee. Calculation uses integer millisatoshis. Numberlottery's separate LNbits support amount is the integer part of twice the fee percentage divided by 100, sent to `lnbits@nostr.com` when positive. The original owner view shows unpaid amounts. Ticket invoice lifetimes are capped at the remaining time until closing or seven days, whichever is shorter. A matching paid event uses the LNbits payment update timestamp. If that evidence is unavailable, the first observed settlement time determines eligibility. Late payments go to manual refund review. A delayed pre-close event can correct a late flag before the draw locks in the block. The core update timestamp can itself lag the network settlement.

The guest records a payout claim and its unique payment hash in one short storage transaction before calling the wallet. A storage rollback cannot undo a Lightning payment. Once a transfer is submitted it cannot be automatically reissued. Use **Check** to refresh a pending payment and inspect the wallet history before any manual settlement. The owner must resolve failed payouts and ambiguous interruptions. Games with unresolved obligations cannot be deleted.

![Organizer dashboard](docs/hashlottery-1440-admin.png)
![Public game](docs/hashlottery-1440-public.png)
<img src="docs/hashlottery-390-public.png" alt="Mobile public game in dark mode" width="300">
<img src="docs/hashlottery-390-explorer.png" alt="Custom explorer setting on a phone" width="300">

## Permissions

| Permission | Purpose |
| --- | --- |
| `ext.storage.read`, `ext.storage.write` | Read and update owner-scoped games, tickets and payout records. |
| `ext.storage.transaction` | Store the selected block and reserve each payout with its payment reference atomically. |
| `wallet.list` | Select a Lightning wallet owned by the organizer. |
| `wallet.create_invoice_public` | Create buy-in invoices for the selected game only. |
| `wallet.invoice_status` | Verify each settlement against the game and expected amount. |
| `utils.basic` | Decode invoice amounts and hashes. |
| `wallet.pay_invoice` | Resolve recipient Lightning addresses via LNURL. |
| `wallet.pay_invoice_background` | Pay winning players and the original support tribute with a separate wallet grant. |
| `wallet.payments.refresh` | Let the owner check a submitted transfer. |
| `scheduler.user` | Run one per-user draw handler once a minute. |
| `http.request` | Request blocks from the selected, administrator-approved HTTPS origin. The manifest requests only `https://mempool.space`. |

## Development

Use Rust 1.96.1, Node.js 24, Python 3.12 and uv. Set `LNBITS_CORE_PATH` to a clean checkout of the above core commit. Set `LNBITS_REGISTRY_PATH` to a checkout of [lnbits-extensions-wasm](https://github.com/lnbits/lnbits-extensions-wasm/tree/92c5bc97a865140e1fdedfa899c905466f1a76a8) at 92c5bc97a865140e1fdedfa899c905466f1a76a8. Use absolute paths.

```sh
rustup toolchain install 1.96.1 --profile minimal --component rustfmt,clippy --target wasm32-wasip2
export RUSTUP_TOOLCHAIN=1.96.1
(cd "$LNBITS_CORE_PATH" && uv sync --locked && npm ci && npx playwright install chromium)
export PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
npm ci --ignore-scripts
make check
make build
make package
make test-integration
```

`make check` checks formatting, runs Clippy on native and WASM code and runs Rust unit tests. Edit templates under `dev/templates` and logic in `dev/app.js`. The build precompiles Vue templates for CSP and creates the WASI component. The package target validates the ZIP using registry tooling and writes checksums in `dist`.

The integration test substitutes external LNURL and mempool.space responses and advances the guest clock for the closing window. It runs the WASM component on a real LNbits scheduler, uses temporary SQLite and FakeWallet and tests two winners, a losing ticket, a late settlement and a denied payout. It exercises exact HTTPS grants, denial on a different port, malformed responses, separate draws using different providers and a delayed join. The provider fixture deliberately repeats a payout invoice, then changes the available block. The test checks that recovery keeps the original draw and pays both prizes exactly once, together with the separate support transfer. Playwright covers desktop light and phone dark workflows. Set `NUMBERLOTTERY_SOURCE` to a clone of Numberlottery containing commit 30454787fadd8881e9d4319a0c46f6ba617d5621 for comparison captures under `dist`.

## Release

Update the version, release notes, lockfiles and built files. Run the checks and review the desktop and phone captures. Push to main and wait for CI. A new matching version tag triggers verification and publishes the tested ZIP and SHA256SUMS. Check the public assets against the CI artifact before requesting registration.

## Attribution

The original templates, artwork and UI logic are adapted from [Numberlottery](https://github.com/lnbits/numberlottery/tree/30454787fadd8881e9d4319a0c46f6ba617d5621) under the [MIT license](LICENSE). See [third-party license](THIRD_PARTY_LICENSE) for the bridge adaptation.

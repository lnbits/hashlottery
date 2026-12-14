# Hash Lottery

> This extension is a Rust WASM migration of the original [Numberlottery](https://github.com/lnbits/numberlottery) LNbits extension by arcbtc.

**Blocked development build.** The original accepts a custom mempool.space explorer URL. The current host only authorizes HTTPS origins declared in the manifest. This local build tests the default mempool.space provider. A custom URL is disabled in the form and rejected by the guest. Keep this build out of releases and registries.

## Installation and compatibility

Use a disposable LNbits instance with FakeWallet and a fresh database. The earliest verified core is [dev d6c8ec177a5409874459ceaccc9b675a5bf65cfd](https://github.com/lnbits/lnbits/commit/d6c8ec177a5409874459ceaccc9b675a5bf65cfd). The version string in that checkout is 1.7.1. **The published v1.7.1 lacks required APIs** including source-scoped invoice status and synchronized exports. Follow the integration instructions below for a clean installation, activation and permission checks via the extension manager. The initial storage migration does not import Python data.

## Game rules

Create a game, select the receiving and payout wallet and set the maximum buy-in, odds, fee (0–50%) and closing time. Approve an external background payment grant for the wallet. The cap applies to each payment, so ensure the wallet can fund multiple winners and their routing fees.

Players enter a stake, Lightning address and number from zero through odds minus one. The public page shows a Lightning invoice and confirms payment. Multiple players can choose the same number. New entries close 30 minutes before the draw.

The scheduled handler stores the latest Bitcoin block hash from the configured explorer at its first successful fetch after closing. The last six hexadecimal digits, interpreted as an integer modulo the odds, give the winning number. The provider and timing affect the result. The host cannot independently verify which block was current at a particular instant.

Each winner is owed the stake multiplied by the odds, less the percentage fee. Calculation uses integer millisatoshis. Numberlottery's separate LNbits support amount is the integer part of twice the fee percentage divided by 100, sent to `lnbits@nostr.com` when positive. The original owner view shows unpaid amounts. A payment first confirmed after closing is flagged for manual refund to avoid paying a guess placed after the result was known.

Once a transfer is submitted it cannot be automatically reissued. Use **Check** to refresh a pending payment and inspect the wallet history before any manual settlement. The owner must resolve failed payouts and ambiguous interruptions. Games with unresolved obligations cannot be deleted.

![Organizer dashboard](docs/hashlottery-1440-admin.png)
![Public game](docs/hashlottery-1440-public.png)
<img src="docs/hashlottery-390-public.png" alt="Mobile public game in dark mode" width="300">

## Permissions

| Permission | Purpose |
| --- | --- |
| `ext.storage.read`, `ext.storage.write` | Read and update owner-scoped games, tickets and payout records. |
| `wallet.list` | Select a Lightning wallet owned by the organizer. |
| `wallet.create_invoice_public` | Create buy-in invoices for the selected game only. |
| `wallet.invoice_status` | Verify each settlement against the game and expected amount. |
| `utils.basic` | Decode invoice amounts and hashes. |
| `wallet.pay_invoice` | Resolve recipient Lightning addresses via LNURL. |
| `wallet.pay_invoice_background` | Pay winning players and the original support tribute with a separate wallet grant. |
| `wallet.payments.refresh` | Let the owner check a submitted transfer. |
| `scheduler.user` | Run one per-user draw handler once a minute. |
| `http.request` | Request blocks from the approved `https://mempool.space` origin. |

## Development

Use Rust 1.96.1, Node.js 24, Python 3.12 and uv. Set `LNBITS_CORE_PATH` to a clean checkout of the above core commit. Set `LNBITS_REGISTRY_PATH` to a checkout of [lnbits-extensions-wasm](https://github.com/lnbits/lnbits-extensions-wasm/tree/f8fc89e69dd1ee6c6a90f42f33405ddf7cf25687) at f8fc89e69dd1ee6c6a90f42f33405ddf7cf25687. Use absolute paths.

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

The integration test substitutes external LNURL and mempool.space responses and advances the guest clock for the closing window. It runs the WASM component on a real LNbits scheduler, uses temporary SQLite and FakeWallet and tests two winners and a losing ticket. The Playwright scenarios cover desktop light and phone dark workflows. Set `NUMBERLOTTERY_SOURCE` to a clone of Numberlottery containing commit 30454787fadd8881e9d4319a0c46f6ba617d5621 for comparison captures under `dist`.

## Release

Do not publish while custom explorer support is unresolved. After resolving compatibility and testing the complete feature set, update the version, release notes, lockfiles and built files. Push to main and wait for CI. A new matching version tag triggers verification and publishes the tested ZIP and SHA256SUMS. Check the public assets against the CI artifact before requesting registration.

## Attribution

The original templates, artwork and UI logic are adapted from [Numberlottery](https://github.com/lnbits/numberlottery/tree/30454787fadd8881e9d4319a0c46f6ba617d5621) under the [MIT license](LICENSE). See [third-party license](THIRD_PARTY_LICENSE) for the bridge adaptation.

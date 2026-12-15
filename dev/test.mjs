import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createRequire} from 'node:module'
const {BASE_URL: base, ADMIN_TOKEN: owner, LNBITS_CORE_PATH: core} = process.env
assert.ok(base.startsWith('http://127.0.0.1:'))
async function http(
  path,
  method = 'GET',
  body,
  token = owner,
  key = null,
  retries = 5
) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: 'Bearer ' + token} : {}),
      ...(key ? {'X-Api-Key': key} : {})
    },
    body: JSON.stringify(body)
  })
  // Four games can occupy all of the host's default slots on a minute tick.
  // Retry only a read rejected before the guest ran, never a payment or write.
  if (
    method === 'GET' &&
    path.startsWith(endpoint + '/games/') &&
    res.status === 400 &&
    retries > 0 &&
    (await res.json()).detail ===
      "WASM extension 'hashlottery' has too many active invocations."
  ) {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return http(path, method, body, token, key, retries - 1)
  }
  assert.ok(res.ok, method + ' ' + path + ' ' + res.status)
  return res.json()
}
const endpoint = '/api/v1/ext/hashlottery'
async function call(path, method, body, token, ok = true) {
  const res = await http(endpoint + path, method, body, token)
  assert.equal(res.ok, ok, path + ': ' + (res.error || 'invalid response'))
  return res.data
}
const password = randomUUID()
await http('/users/api/v1/user', 'POST', {
  username: 'player',
  password,
  password_repeat: password
})
const {access_token: visitor} = await http(
  '/api/v1/auth',
  'POST',
  {username: 'player', password},
  null
)
await http('/api/v1/extension/hashlottery/enable', 'PUT', undefined, visitor)
const guestWallet = (await http('/api/v1/auth', 'GET', undefined, visitor))
  .wallets[0]
await http('/users/api/v1/balance', 'PUT', {id: guestWallet.id, amount: 5000})
const pay = bolt11 =>
  http(
    '/api/v1/payments',
    'POST',
    {out: true, bolt11},
    null,
    guestWallet.adminkey
  )
const wallets = await call('/wallets')
const wallet = wallets.find(w => w.value !== process.env.BENEFICIARY).value
const explorer = 'https://explorer.example.org:8443/bitcoin'
const params = {
  wallet,
  name: 'Sunday draw',
  closing_date: Math.floor(Date.now() / 1000) + 86400,
  buy_in_max: 100,
  odds: 10,
  mempool: 'https://mempool.space',
  haircut: 5
}
await call('/games', 'POST', params, visitor, false)
await call('/games', 'POST', {...params, haircut: 51}, owner, false)
await call('/games', 'POST', {...params, closing_date: 1}, owner, false)
await call(
  '/games',
  'POST',
  {...params, mempool: 'http://example.org'},
  owner,
  false
)
await call(
  '/games',
  'POST',
  {...params, mempool: 'https://explorer.example.org:8443/malformed'},
  owner,
  false
)
const denied = await fetch(base + endpoint + '/games', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + owner,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    ...params,
    mempool: 'https://explorer.example.org/bitcoin'
  })
})
assert.ok(
  denied.status === 403,
  'A different HTTPS port must be denied, status ' + denied.status
)
assert.deepEqual(await call('/games'), [])
assert.deepEqual(await call('/games', 'GET', undefined, visitor), [])
console.log(
  'PASS exact HTTPS grants, wrong port denial and malformed block rejection'
)
await http(
  '/api/v1/extension/hashlottery/permissions/background-payment',
  'POST',
  {
    wallet_id: wallet,
    max_amount: 3000,
    destination_policy: 'external_allowed'
  }
)
const {chromium} = createRequire(core + '/package.json')('playwright')
const browser = await chromium.launch()
const original = Boolean(process.env.NUMBERLOTTERY_SOURCE)
const [adminWallet] = (await http('/api/v1/auth')).wallets.filter(
  w => w.id === wallet
)
try {
  for (const [width, height, dark] of [
    [1440, 960, false],
    [390, 844, true]
  ]) {
    const shared = await call('/games', 'POST', params)
    const legacyGame = original
      ? await http(
          '/numberlottery/api/v1',
          'POST',
          params,
          null,
          adminWallet.adminkey
        )
      : null
    for (const legacy of original ? [true, false] : [false]) {
      const context = await browser.newContext({
        viewport: {width, height},
        timezoneId: 'UTC'
      })
      const errors = []
      const page = await context.newPage()
      page.setDefaultTimeout(15000)
      page.on('pageerror', err => errors.push(err.message))
      page.on('console', m => {
        if (m.type() === 'error' || /content security policy/i.test(m.text()))
          errors.push(m.location().url + ' ' + m.text())
      })
      await page.addInitScript(() => {
        if (window === window.top && location.protocol === 'http:')
          localStorage.setItem('lnbits.disclaimerShown', 'true')
      })
      await context.addCookies([
        {name: 'cookie_access_token', value: owner, url: base},
        {name: 'is_lnbits_user_authorized', value: 'true', url: base}
      ])
      const prefix = legacy ? '/numberlottery/' : '/ext/hashlottery'
      const name = (legacy ? 'original' : 'hashlottery') + '-' + width
      try {
        await page.goto(base + prefix + '?dark=' + dark)
        const ui = legacy
          ? page
          : page.frameLocator('iframe.wasm-extension-frame')
        await ui.getByText('Sunday draw', {exact: true}).first().waitFor()
        await ui
          .locator(dark ? 'body.body--dark' : 'body.body--light')
          .waitFor()
        await page.screenshot({path: 'dist/' + name + '-admin.png'})
        await ui
          .getByRole('button', {name: 'Create numbers game', exact: true})
          .click()
        await ui.getByText('Title *', {exact: true}).waitFor()
        await page.waitForTimeout(400)
        await page.screenshot({path: 'dist/' + name + '-form.png'})
        if (legacy)
          await ui
            .getByRole('button', {name: 'Cancel', exact: true})
            .first()
            .click()
        else {
          const form = ui.locator('.q-dialog')
          await form.locator('input[type="text"]').nth(0).fill('My draw')
          await form
            .locator('input[type="text"]')
            .nth(1)
            .fill('2037-01-30 10:00')
          await form.locator('.q-select').first().click()
          await ui.getByText('LNbits wallet', {exact: true}).first().click()
          await form.locator('.q-select').nth(1).click()
          await ui.getByText('10-1', {exact: true}).first().click()
          await form.locator('input[type="number"]').first().fill('100')
          await form.getByText('mempool.space link', {exact: true}).click()
          const custom = form.locator('input[type="text"]').last()
          await custom.waitFor()
          assert.equal(await custom.inputValue(), params.mempool)
          await custom.fill(explorer + '/')
          await page.waitForTimeout(300)
          await page.screenshot({path: 'dist/' + name + '-explorer.png'})
          await form
            .getByRole('button', {name: 'Create numbers', exact: true})
            .click()
          await ui.getByText('My draw', {exact: true}).waitFor()
          const created = (await call('/games')).find(
            row => row.name === 'My draw'
          )
          assert.equal(created.wallet, wallet)
          assert.equal(created.mempool, explorer)
          await call('/games/' + created.id, 'DELETE')
        }
        await page.goto('about:blank')
        await context.clearCookies()
        await page.goto(
          base +
            (legacy ? prefix + legacyGame.id : prefix + '/' + shared.id) +
            '?dark=' +
            dark
        )
        await ui.getByText('Sunday draw', {exact: true}).waitFor()
        await ui
          .locator('input[type="text"]')
          .first()
          .fill('player@example.org')
        await ui.locator('input[type="number"]').nth(0).fill('100')
        await ui.locator('input[type="number"]').nth(1).fill('3')
        await ui.getByText('Sunday draw', {exact: true}).click()
        await page.waitForTimeout(400)
        await page.screenshot({
          path: 'dist/' + name + '-public.png',
          fullPage: true
        })
        if (!legacy) {
          const pending = Promise.withResolvers()
          const release = Promise.withResolvers()
          const joinURL = base + endpoint + '/join'
          await page.route(joinURL, async route => {
            pending.resolve(route.request())
            await release.promise
            await route.continue()
          })
          const received = page.waitForResponse(
            r =>
              r.url() === base + endpoint + '/join' &&
              r.request().method() === 'POST'
          )
          const socket = page.waitForEvent('websocket', ws =>
            ws.url().includes('/api/v1/payments/ws/')
          )
          await ui.getByRole('button', {name: 'Join numbers game'}).click()
          try {
            const sent = await Promise.race([
              pending.promise,
              received.then(() => null)
            ])
            assert.ok(sent)
            assert.equal(sent.postDataJSON().ln_address, 'player@example.org')
            for (const field of await ui.locator('input').all()) {
              assert.equal(await field.isEditable(), false)
            }
          } finally {
            release.resolve()
          }
          const inv = (await (await received).json()).data
          await page.unroute(joinURL)
          await ui.getByText('player@example.org', {exact: true}).waitFor()
          assert.equal(inv.block_number, 3)
          assert.equal(inv.buy_in, 100)
          await ui.getByText('Pay this invoice to join the game').waitFor()
          await ui.locator('canvas').first().waitFor()
          assert.ok((await socket).url().endsWith(inv.payment_hash))
          await pay(inv.payment_request)
          await ui.getByText('Invoice paid, you joined the game!').waitFor()
          assert.equal(
            (await call('/games/' + shared.id + '/players')).length,
            1
          )
          assert.deepEqual(errors, [])
        }
        console.log('PASS', name)
      } catch (e) {
        console.error(errors)
        await page.screenshot({path: 'dist/' + name + '-error.png'})
        throw e
      } finally {
        await context.close()
      }
    }
  }
} finally {
  await browser.close()
}
const closingDate = Math.floor(Date.now() / 1000) + 3600
const draw = await call('/games', 'POST', {
  ...params,
  closing_date: closingDate,
  name: 'Prize test',
  mempool: explorer
})
await call('/games/' + draw.id, 'DELETE', undefined, visitor, false)
await call('/games/' + draw.id + '/players', 'GET', undefined, visitor, false)
const join = {
  game: draw.id,
  buy_in: 10,
  block_number: 2,
  ln_address: 'player@example.org'
}
await call('/join', 'POST', {...join, block_number: 10}, null, false)
await call('/join', 'POST', {...join, buy_in: 101}, null, false)
const invoices = await Promise.all(
  [3, 3, 4].map(block_number =>
    call('/join', 'POST', {...join, block_number}, null)
  )
)
assert.equal(new Set(invoices.map(i => i.payment_hash)).size, 3)
for (const inv of invoices) {
  const read = () =>
    call('/status/' + draw.id + '/' + inv.payment_hash, 'GET', undefined, null)
  assert.equal((await read()).paid, false)
  await pay(inv.payment_request)
  assert.ok((await read()).paid)
  assert.ok((await read()).paid)
}
const info = () => call('/games/' + draw.id, 'GET', undefined, null)
assert.equal((await info()).wallet, undefined)
await call('/games/' + draw.id, 'DELETE', undefined, owner, false)
console.log(
  'PASS concurrent tickets, duplicate checks, validation, owner isolation'
)
const over = await call('/games', 'POST', {
  ...params,
  odds: 100,
  name: 'Grant boundary',
  haircut: 50,
  closing_date: closingDate
})
const overBet = {...join, game: over.id, buy_in: 100, block_number: 12}
const first = await call('/join', 'POST', overBet, null)
const late = await call('/join', 'POST', overBet, null)
await pay(first.payment_request)
const checkOver = inv =>
  call('/status/' + over.id + '/' + inv.payment_hash, 'GET', undefined, null)
assert.ok((await checkOver(first)).paid)
writeFileSync(process.env.TEST_CLOCK, '2000')
assert.ok((await info()).closing)
await call('/join', 'POST', join, null, false)
writeFileSync(process.env.TEST_CLOCK, '3700')
await pay(late.payment_request)
assert.ok((await checkOver(late)).late)
for (let n = 0; n < 95; n++) {
  if (
    (await info()).completed &&
    (await call('/games/' + over.id, 'GET', undefined, null)).completed
  )
    break
  await new Promise(resolve => setTimeout(resolve, 2000))
}
const done = await info()
assert.equal(done.completed, true)
assert.equal(done.block_hash, '0'.repeat(63) + 'd')
assert.equal(
  (await call('/games/' + over.id, 'GET', undefined, null)).block_number,
  12
)
assert.equal(done.block_number, 3)
const players = await call('/games/' + draw.id + '/players')
assert.equal(players.filter(t => t.paid).length, 2)
assert.ok(players.filter(t => t.paid).every(t => t.block_number === 3))
const beneficiary = (await http('/api/v1/auth')).wallets.find(
  w => w.id === process.env.BENEFICIARY
)
assert.equal(beneficiary.balance_msat, 191000)
await call('/games/' + draw.id, 'DELETE')
assert.ok(!(await call('/games')).some(row => row.id === draw.id))
console.log(
  'PASS cutoff, scheduled block lookup, two winners and one nonwinning ticket'
)

const manual = await call('/games/' + over.id + '/players')
assert.equal(manual.find(row => row.late).owed_msat, 100000)
assert.equal(manual.find(row => !row.late).owed_msat, 5000000)
assert.equal(manual.find(row => !row.late).payout, 'owed')
await call('/games/' + over.id, 'DELETE', undefined, owner, false)
console.log(
  'PASS denied payout above grant, original support transfer and late payment refund review'
)

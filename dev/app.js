// Adapted from Numberlottery by arcbtc, (c) 2023 LNbits
const {connect, call, followTheme, request} = window.hashlotteryBridge
const notify = message => Quasar.Notify.create({type: 'positive', message})
const error = e =>
  Quasar.Notify.create({
    type: 'negative',
    message: e.message || 'Request failed'
  })
const format = (row, pattern) => ({
  ...row,
  closing_date: Quasar.date.formatDate(
    new Date(row.closing_date * 1000),
    pattern
  )
})
const admin = {
  render: adminView,
  data() {
    return {
      games: [],
      wallets: [],
      saving: false,
      players: {
        show: false,
        data: []
      },
      numbersTable: {
        columns: [
          {name: 'id', align: 'left', label: 'ID', field: 'id'},
          {name: 'name', align: 'left', label: 'Name', field: 'name'},
          {
            name: 'closing_date',
            align: 'right',
            label: 'Closing Date',
            field: 'closing_date'
          },
          {
            name: 'buy_in_max',
            align: 'left',
            label: 'buy_in_max',
            field: 'buy_in_max'
          },
          {
            name: 'odds',
            align: 'left',
            label: 'odds',
            field: 'odds'
          },
          {
            name: 'haircut',
            align: 'left',
            label: 'haircut',
            field: 'haircut'
          },
          {
            name: 'completed',
            align: 'left',
            label: 'completed',
            field: 'completed'
          }
        ],
        pagination: {
          rowsPerPage: 10
        }
      },
      playersTable: {
        columns: [
          {name: 'id', align: 'left', label: 'ID', field: 'id'},
          {
            name: 'ln_address',
            align: 'left',
            label: 'LN Address',
            field: 'ln_address'
          },
          {name: 'buy_in', align: 'left', label: 'Buy in', field: 'buy_in'},
          {
            name: 'block_number',
            align: 'left',
            label: 'Number',
            field: 'block_number'
          },
          {name: 'owed', align: 'left', label: 'Owed', field: 'owed'},
          {name: 'paid', align: 'left', label: 'Paid', field: 'paid'}
        ],
        pagination: {
          rowsPerPage: 10
        }
      },
      formDialogNumbers: {
        show: false,
        fixedAmount: true,
        data: {
          name: '',
          haircut: null,
          buy_in_max: null,
          odds: null,
          mempool: 'https://mempool.space',
          wallet: null
        }
      }
    }
  },
  async mounted() {
    this.wallets = await call('/wallets')
    await this.refresh()
  },
  methods: {
    open(url) {
      return request({action: 'navigation.open_new_tab', url})
    },
    async refresh() {
      this.games = (await call('/games')).map(row =>
        format(row, 'YYYY-MM-DD HH:mm:ss')
      )
    },
    exportCSV() {
      const cols = this.numbersTable.columns
      return request({
        action: 'ui.download_csv',
        filename: 'hashlottery.csv',
        columns: cols.map(c => c.label),
        rows: this.games.map(row => cols.map(c => row[c.field]))
      })
    },
    closeFormDialog() {
      this.formDialogNumbers.data = {
        name: '',
        haircut: null,
        buy_in_max: null,
        odds: null,
        mempool: 'https://mempool.space',
        wallet: null
      }
    },
    async openPlayers(id) {
      const g = this.games.find(row => row.id === id)
      this.players = {
        show: true,
        id,
        data: await call('/games/' + id + '/players'),
        support: g.haircut === 50 ? JSON.parse(g.support) : null
      }
    },
    async reconcile(ticket) {
      await call(
        '/games/' + this.players.id + '/' + ticket + '/reconcile',
        'POST',
        {}
      )
      await this.refresh()
      await this.openPlayers(this.players.id)
    },
    async grant(wallet, forcePrompt = false) {
      const response = await request({
        action: 'permissions.request_background_payment',
        forcePrompt,
        grant: {
          walletId: wallet,
          maxAmount:
            this.formDialogNumbers.data.buy_in_max *
            this.formDialogNumbers.data.odds,
          destinationPolicy: 'external_allowed'
        }
      })
      if (
        !response.approved ||
        response.grant.destination_policy !== 'external_allowed'
      )
        throw new Error(
          'Approve external payouts for this wallet before creating a game.'
        )
    },
    async createGame() {
      if (this.saving) return
      const data = {...this.formDialogNumbers.data}
      data.haircut ??= 0
      if (!data.mempool?.startsWith('https://'))
        throw new Error('Enter a public HTTPS explorer URL.')
      data.closing_date = Math.floor(
        new Date(data.closing_date.replace(' ', 'T')).getTime() / 1000
      )
      if (!(data.closing_date > Date.now() / 1000 + 1800))
        throw new Error('Choose a date at least 30 minutes ahead.')
      this.saving = true
      try {
        await this.grant(data.wallet)
        await call('/games', 'POST', data)
        this.formDialogNumbers.show = false
        await this.refresh()
      } finally {
        this.saving = false
      }
    },
    deleteGame(id) {
      Quasar.Dialog.create({
        message: 'Are you sure you want to delete this numbers?',
        cancel: true
      }).onOk(async () => {
        try {
          await call('/games/' + id, 'DELETE')
          await this.refresh()
        } catch (e) {
          error(e)
        }
      })
    }
  }
}

function game(pool, port) {
  const id = pool.id
  let timer, refresh
  return {
    render: publicView,
    data() {
      return {
        algorithm: false,
        amount: 0,
        number: 0,
        numbers: format(pool, 'YYYY-MM-DD HH:mm'),
        qr: {show: false},
        paymentTick: false,
        lnaddress: '',
        saving: false
      }
    },
    computed: {
      closing() {
        return this.numbers.closing
      }
    },
    mounted() {
      port.addEventListener('message', this.payment)
      refresh = setInterval(() => this.refresh().catch(error), 30000)
    },
    beforeUnmount() {
      port.removeEventListener('message', this.payment)
      clearInterval(refresh)
      this.unsubscribe()
    },
    methods: {
      async refresh() {
        this.numbers = format(await call('/games/' + id), 'YYYY-MM-DD HH:mm')
      },
      async joinGame() {
        if (this.saving || this.qr.show || this.closing) return
        this.saving = true
        try {
          const data = await call('/join', 'POST', {
            game: id,
            block_number: this.number,
            buy_in: this.amount,
            ln_address: this.lnaddress
          })
          this.qr = {...data, show: true, checking: false}
          timer = setInterval(this.check, 3000)
          await request({
            action: 'payment.subscribe',
            subscriptionId: data.payment_hash,
            paymentHash: data.payment_hash
          })
        } finally {
          this.saving = false
        }
      },
      payment({data}) {
        if (
          data?.type === 'lnbits-extension:event' &&
          data.event === 'payment.settled' &&
          data.paymentHash === this.qr.payment_hash
        )
          this.check()
      },
      unsubscribe() {
        clearInterval(timer)
        if (!this.qr.payment_hash) return
        return request({
          action: 'payment.unsubscribe',
          subscriptionId: this.qr.payment_hash
        })
      },
      async check() {
        const ticket = this.qr
        if (ticket.checking || !ticket.show) return
        ticket.checking = true
        try {
          const status = await call('/status/' + id + '/' + ticket.payment_hash)
          if (!ticket.show || ticket !== this.qr) return
          if (status.paid) {
            this.qr.show = false
            this.paymentTick = true
            this.lnaddress = ''
            notify(
              status.late
                ? 'Late payment. Contact the organizer for a refund.'
                : 'Invoice paid, you joined the game!'
            )
            await this.refresh()
          } else if (status.failed) {
            this.qr.show = false
            error(new Error('Payment failed or expired.'))
          }
        } catch (e) {
          if (ticket.show && ticket === this.qr) error(e)
        } finally {
          ticket.checking = false
        }
      },
      async copyText() {
        await Quasar.copyToClipboard(location.origin + '/ext/hashlottery/' + id)
        notify('Copied numbers link to clipboard!')
      },
      async copyInvoice() {
        await Quasar.copyToClipboard(this.qr.payment_request)
        notify('Invoice URL copied to clipboard!')
      }
    }
  }
}

async function start() {
  const context = await request({action: 'context'})
  const page = context.public
    ? game(await call('/games/' + context.routeParams.game), await connect())
    : admin
  const app = Vue.createApp(page)
  app.use(Quasar, {plugins: {Notify: Quasar.Notify, Dialog: Quasar.Dialog}})
  app.component('qrcode-vue', QrcodeVue.default)
  app.config.errorHandler = error
  await followTheme()
  app.mount('#hashlottery')
}
start().catch(e => {
  document.querySelector('#hashlottery').textContent = e.message
})

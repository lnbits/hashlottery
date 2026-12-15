const adminView = (()=>{
const { createTextVNode: _createTextVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, createElementVNode: _createElementVNode, renderList: _renderList, Fragment: _Fragment, openBlock: _openBlock, createElementBlock: _createElementBlock, toDisplayString: _toDisplayString, createBlock: _createBlock, createCommentVNode: _createCommentVNode, resolveDirective: _resolveDirective, withDirectives: _withDirectives } = Vue

const _hoisted_1 = { class: "row q-col-gutter-md" }
const _hoisted_2 = { class: "col-12 col-md-7 q-gutter-y-md" }
const _hoisted_3 = { class: "row items-center no-wrap q-mb-md" }
const _hoisted_4 = { class: "col-auto" }
const _hoisted_5 = { class: "col-12 col-md-5 q-gutter-y-md" }
const _hoisted_6 = { key: 0 }
const _hoisted_7 = { key: 0 }
const _hoisted_8 = { class: "q-gutter-md" }
const _hoisted_9 = { class: "row" }
const _hoisted_10 = { class: "col" }
const _hoisted_11 = { class: "row items-center justify-end" }
const _hoisted_12 = { class: "row items-center justify-end" }
const _hoisted_13 = { class: "col" }
const _hoisted_14 = { class: "row" }
const _hoisted_15 = { class: "col" }
const _hoisted_16 = { class: "col" }
const _hoisted_17 = { class: "col" }

return function render(_ctx, _cache) {
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_th = _resolveComponent("q-th")
  const _component_q_tr = _resolveComponent("q-tr")
  const _component_q_td = _resolveComponent("q-td")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_table = _resolveComponent("q-table")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_expansion_item = _resolveComponent("q-expansion-item")
  const _component_q_list = _resolveComponent("q-list")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_date = _resolveComponent("q-date")
  const _component_q_popup_proxy = _resolveComponent("q-popup-proxy")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_time = _resolveComponent("q-time")
  const _component_q_select = _resolveComponent("q-select")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createVNode(_component_q_btn, {
        class: "q-ma-md",
        onClick: $event => (_ctx.formDialogNumbers.show = true),
        color: "primary"
      }, {
        default: _withCtx(() => [...(_cache[0] || (_cache[0] = [
          _createTextVNode("Create numbers game", -1 /* CACHED */)
        ]))]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["onClick"]),
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("div", _hoisted_3, [
                _cache[2] || (_cache[2] = _createElementVNode("div", { class: "col" }, [
                  _createElementVNode("h5", { class: "text-subtitle1 q-my-none" }, "Games")
                ], -1 /* CACHED */)),
                _createElementVNode("div", _hoisted_4, [
                  _createVNode(_component_q_btn, {
                    flat: "",
                    color: "grey",
                    onClick: _ctx.exportCSV
                  }, {
                    default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
                      _createTextVNode("Export to CSV", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _createVNode(_component_q_table, {
                dense: "",
                flat: "",
                rows: _ctx.games,
                "row-key": "id",
                columns: _ctx.numbersTable.columns,
                pagination: _ctx.numbersTable.pagination,
                "onUpdate:pagination": $event => ((_ctx.numbersTable.pagination) = $event)
              }, {
                header: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_th, { "auto-width": "" }),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_th, {
                          key: col.name,
                          props: props,
                          textContent: _toDisplayString(col.label)
                        }, null, 8 /* PROPS */, ["props", "textContent"]))
                      }), 128 /* KEYED_FRAGMENT */)),
                      _createVNode(_component_q_th, { "auto-width": "" })
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                body: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            unelevated: "",
                            dense: "",
                            size: "sm",
                            icon: "launch",
                            color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5',
                            onClick: $event => (_ctx.open('/ext/hashlottery/' + props.row.id))
                          }, null, 8 /* PROPS */, ["color", "onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_td, {
                          key: col.name,
                          props: props,
                          textContent: _toDisplayString(col.value)
                        }, null, 8 /* PROPS */, ["props", "textContent"]))
                      }), 128 /* KEYED_FRAGMENT */)),
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "sm",
                            onClick: $event => (_ctx.deleteGame(props.row.id)),
                            icon: "cancel",
                            color: "pink"
                          }, null, 8 /* PROPS */, ["onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "sm",
                            onClick: $event => (_ctx.openPlayers(props.row.id)),
                            icon: "groups",
                            color: "secondary"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[3] || (_cache[3] = [
                                  _createTextVNode("View players", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */)
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["rows", "columns", "pagination", "onUpdate:pagination"])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createElementVNode("div", _hoisted_5, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [...(_cache[4] || (_cache[4] = [
              _createElementVNode("h6", { class: "text-subtitle1 q-my-none" }, "LNbits Numbers extension", -1 /* CACHED */)
            ]))]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_card_section, { class: "q-pa-none" }, {
            default: _withCtx(() => [
              _createVNode(_component_q_separator),
              _createVNode(_component_q_list, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_card_section, null, {
                    default: _withCtx(() => [...(_cache[5] || (_cache[5] = [
                      _createElementVNode("p", null, [
                        _createElementVNode("b", null, "Bitcoin Numbers")
                      ], -1 /* CACHED */),
                      _createElementVNode("h5", { class: "text-subtitle1 q-my-none" }, " A numbers game powered by Bitcoin block data. ", -1 /* CACHED */),
                      _createElementVNode("p", null, [
                        _createTextVNode(" Set a date, time and odds. At closing the game fetches the latest Bitcoin block hash to calculate a winning number. "),
                        _createElementVNode("br"),
                        _createElementVNode("br"),
                        _createElementVNode("strong", null, "How it works"),
                        _createElementVNode("br"),
                        _createTextVNode(" The game converts the last six hex digits of the block hash to a number, then takes the remainder after division by the odds. "),
                        _createElementVNode("br"),
                        _createTextVNode("Higher odds mean a smaller chance of winning and a larger payout. "),
                        _createElementVNode("br"),
                        _createTextVNode("Maximum odds are 10,000,000 to one. "),
                        _createElementVNode("br"),
                        _createElementVNode("br"),
                        _createElementVNode("strong", null, "Example"),
                        _createElementVNode("br"),
                        _createTextVNode(" With odds of 10 to one, each player picks a number between 0 and 9. Winners get ten times their bet minus the fee. "),
                        _createElementVNode("br"),
                        _createElementVNode("br"),
                        _createElementVNode("strong", null, "Risks"),
                        _createElementVNode("br"),
                        _createTextVNode(" The game relies on the selected block explorer. Provider manipulation or delays could change the result. A very large prize could also give miners an incentive to seek a particular hash ending. ")
                      ], -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }),
                  _createVNode(_component_q_expansion_item, {
                    icon: "swap_vertical_circle",
                    label: "API info"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_btn, {
                        flat: "",
                        label: "Swagger API",
                        onClick: $event => (_ctx.open('/docs#/Hash%20Lottery'))
                      }, null, 8 /* PROPS */, ["onClick"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.players.show,
      "onUpdate:modelValue": $event => ((_ctx.players.show) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl" }, {
          default: _withCtx(() => [
            _cache[6] || (_cache[6] = _createElementVNode("strong", null, "Players", -1 /* CACHED */)),
            _createVNode(_component_q_table, {
              dense: "",
              flat: "",
              rows: _ctx.players.data,
              "row-key": "id",
              columns: _ctx.playersTable.columns,
              pagination: _ctx.playersTable.pagination,
              "onUpdate:pagination": $event => ((_ctx.playersTable.pagination) = $event)
            }, {
              header: _withCtx((props) => [
                _createVNode(_component_q_tr, { props: props }, {
                  default: _withCtx(() => [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                      return (_openBlock(), _createBlock(_component_q_th, {
                        key: col.name,
                        props: props,
                        textContent: _toDisplayString(col.label)
                      }, null, 8 /* PROPS */, ["props", "textContent"]))
                    }), 128 /* KEYED_FRAGMENT */)),
                    _createVNode(_component_q_th, { "auto-width": "" })
                  ]),
                  _: 2 /* DYNAMIC */
                }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
              ]),
              _: 1 /* STABLE */
            }, 8 /* PROPS */, ["rows", "columns", "pagination", "onUpdate:pagination"]),
            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.players.data, (player) => {
              return (_openBlock(), _createElementBlock("div", {
                key: player.id
              }, [
                (player.late)
                  ? (_openBlock(), _createElementBlock("p", _hoisted_6, " Refund due for late payment from " + _toDisplayString(player.ln_address), 1 /* TEXT */))
                  : _createCommentVNode("v-if", true),
                (player.payout.submitted)
                  ? (_openBlock(), _createBlock(_component_q_btn, {
                      key: 1,
                      onClick: $event => (_ctx.reconcile(player.id)),
                      label: 'Check '+player.payout.submitted.hash
                    }, null, 8 /* PROPS */, ["onClick", "label"]))
                  : _createCommentVNode("v-if", true)
              ]))
            }), 128 /* KEYED_FRAGMENT */)),
            (_ctx.players.support)
              ? (_openBlock(), _createElementBlock("p", _hoisted_7, "LNbits support " + _toDisplayString(_ctx.players.support), 1 /* TEXT */))
              : _createCommentVNode("v-if", true),
            (_ctx.players.support?.submitted)
              ? (_openBlock(), _createBlock(_component_q_btn, {
                  key: 1,
                  onClick: $event => (_ctx.reconcile('support')),
                  label: "Check support payment"
                }, null, 8 /* PROPS */, ["onClick"]))
              : _createCommentVNode("v-if", true),
            _withDirectives(_createVNode(_component_q_btn, {
              flat: "",
              label: "Close"
            }, null, 512 /* NEED_PATCH */), [
              [_directive_close_popup]
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.formDialogNumbers.show,
      "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.show) = $event),
      position: "top",
      onHide: _ctx.closeFormDialog
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
          default: _withCtx(() => [
            _createElementVNode("div", _hoisted_8, [
              _createVNode(_component_q_input, {
                filled: "",
                dense: "",
                modelValue: _ctx.formDialogNumbers.data.name,
                "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.data.name) = $event),
                modelModifiers: { trim: true },
                type: "text",
                label: "Title *"
              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
              _createElementVNode("div", _hoisted_9, [
                _createElementVNode("div", _hoisted_10, [
                  _createVNode(_component_q_input, {
                    dense: "",
                    filled: "",
                    modelValue: _ctx.formDialogNumbers.data.closing_date,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.data.closing_date) = $event)
                  }, {
                    prepend: _withCtx(() => [
                      _createVNode(_component_q_icon, {
                        name: "event",
                        class: "cursor-pointer"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_popup_proxy, {
                            cover: "",
                            "transition-show": "scale",
                            "transition-hide": "scale"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_date, {
                                modelValue: _ctx.formDialogNumbers.data.closing_date,
                                "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.data.closing_date) = $event),
                                mask: "YYYY-MM-DD HH:mm"
                              }, {
                                default: _withCtx(() => [
                                  _createElementVNode("div", _hoisted_11, [
                                    _withDirectives(_createVNode(_component_q_btn, {
                                      label: "Close",
                                      color: "primary",
                                      flat: ""
                                    }, null, 512 /* NEED_PATCH */), [
                                      [_directive_close_popup]
                                    ])
                                  ])
                                ]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    append: _withCtx(() => [
                      _createVNode(_component_q_icon, {
                        name: "access_time",
                        class: "cursor-pointer"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_popup_proxy, {
                            cover: "",
                            "transition-show": "scale",
                            "transition-hide": "scale"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_time, {
                                modelValue: _ctx.formDialogNumbers.data.closing_date,
                                "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.data.closing_date) = $event),
                                mask: "YYYY-MM-DD HH:mm",
                                format24h: ""
                              }, {
                                default: _withCtx(() => [
                                  _createElementVNode("div", _hoisted_12, [
                                    _withDirectives(_createVNode(_component_q_btn, {
                                      label: "Close",
                                      color: "primary",
                                      flat: ""
                                    }, null, 512 /* NEED_PATCH */), [
                                      [_directive_close_popup]
                                    ])
                                  ])
                                ]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ]),
                _createElementVNode("div", _hoisted_13, [
                  _createVNode(_component_q_select, {
                    filled: "",
                    dense: "",
                    "emit-value": "",
                    class: "overflow-hidden q-pl-xs",
                    modelValue: _ctx.formDialogNumbers.data.wallet,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.data.wallet) = $event),
                    "map-options": "",
                    options: _ctx.wallets,
                    label: "Wallet *"
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"])
                ])
              ]),
              _createElementVNode("div", _hoisted_14, [
                _createElementVNode("div", _hoisted_15, [
                  _createVNode(_component_q_input, {
                    filled: "",
                    dense: "",
                    modelValue: _ctx.formDialogNumbers.data.buy_in_max,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.data.buy_in_max) = $event),
                    modelModifiers: { number: true },
                    type: "number",
                    label: "Max buy in"
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ]),
                _createElementVNode("div", _hoisted_16, [
                  _createVNode(_component_q_select, {
                    class: "q-pl-xs",
                    filled: "",
                    dense: "",
                    modelValue: _ctx.formDialogNumbers.data.odds,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.data.odds) = $event),
                    options: [
          { label: '10-1', value: 10 },
          { label: '100-1', value: 100 },
          { label: '1000-1', value: 1000 },
          { label: '10000-1', value: 10000 },
          { label: '100000-1', value: 100000 },
          { label: '1000000-1', value: 1000000 }
        ],
                    label: "Odds",
                    "emit-value": "",
                    "map-options": ""
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_tooltip, null, {
                        default: _withCtx(() => [...(_cache[7] || (_cache[7] = [
                          _createTextVNode("10 for (10-1, calculate last 2 digits from block), etc", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ]),
                _createElementVNode("div", _hoisted_17, [
                  _createVNode(_component_q_input, {
                    class: "q-pl-xs",
                    filled: "",
                    dense: "",
                    modelValue: _ctx.formDialogNumbers.data.haircut,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.data.haircut) = $event),
                    modelModifiers: { number: true },
                    type: "number",
                    max: "50",
                    label: "Haircut % (max 50)"
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ])
              ]),
              _createVNode(_component_q_expansion_item, {
                group: "extras",
                icon: "settings",
                label: "mempool.space link",
                "content-inset-level": 0.2
              }, {
                default: _withCtx(() => [
                  _cache[8] || (_cache[8] = _createElementVNode("strong", null, "Use your own or custom mempool.space link", -1 /* CACHED */)),
                  _createVNode(_component_q_input, {
                    filled: "",
                    dense: "",
                    required: "",
                    maxlength: "1024",
                    hint: "Use an HTTPS explorer approved by your LNbits administrator.",
                    modelValue: _ctx.formDialogNumbers.data.mempool,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogNumbers.data.mempool) = $event),
                    modelModifiers: { trim: true },
                    type: "text",
                    label: "Link *"
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ]),
                _: 1 /* STABLE */
              }),
              _createElementVNode("div", null, [
                _createVNode(_component_q_btn, {
                  unelevated: "",
                  color: "primary",
                  disable: _ctx.formDialogNumbers.data.name == null || _ctx.formDialogNumbers.data.closing_date == null || _ctx.formDialogNumbers.data.wallet == null || !_ctx.formDialogNumbers.data.buy_in_max || !_ctx.formDialogNumbers.data.odds || !_ctx.formDialogNumbers.data.mempool || _ctx.formDialogNumbers.data.haircut > 50,
                  loading: _ctx.saving,
                  type: "button",
                  onClick: _ctx.createGame
                }, {
                  default: _withCtx(() => [...(_cache[9] || (_cache[9] = [
                    _createTextVNode("Create numbers", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["disable", "loading", "onClick"]),
                _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                  flat: "",
                  color: "grey",
                  class: "q-ml-auto"
                }, {
                  default: _withCtx(() => [...(_cache[10] || (_cache[10] = [
                    _createTextVNode("Cancel", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                })), [
                  [_directive_close_popup]
                ])
              ])
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onHide"])
  ]))
}
})()
const publicView = (()=>{
const { toDisplayString: _toDisplayString, createElementVNode: _createElementVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, createTextVNode: _createTextVNode, openBlock: _openBlock, createBlock: _createBlock, createCommentVNode: _createCommentVNode, createElementBlock: _createElementBlock, withModifiers: _withModifiers, withKeys: _withKeys, normalizeStyle: _normalizeStyle, resolveDirective: _resolveDirective, withDirectives: _withDirectives, Fragment: _Fragment } = Vue

const _hoisted_1 = { class: "q-my-none q-mb-xl" }
const _hoisted_2 = ["textContent"]
const _hoisted_3 = { class: "row justify-center q-gutter-md" }
const _hoisted_4 = { class: "col-auto" }
const _hoisted_5 = { class: "text-subtitle1" }
const _hoisted_6 = ["textContent"]
const _hoisted_7 = { class: "col-auto" }
const _hoisted_8 = { class: "text-subtitle1" }
const _hoisted_9 = ["textContent"]
const _hoisted_10 = { class: "col-auto" }
const _hoisted_11 = { class: "text-subtitle1" }
const _hoisted_12 = ["textContent"]
const _hoisted_13 = { class: "col-auto" }
const _hoisted_14 = { class: "text-subtitle1" }
const _hoisted_15 = ["textContent"]
const _hoisted_16 = { class: "col-auto" }
const _hoisted_17 = ["onKeydown"]
const _hoisted_18 = {
  key: 1,
  class: "row justify-center q-gutter-md"
}
const _hoisted_19 = { class: "col-2" }
const _hoisted_20 = { class: "col-2" }
const _hoisted_21 = ["textContent"]
const _hoisted_22 = { class: "col-6" }
const _hoisted_23 = { class: "q-my-none" }
const _hoisted_24 = ["textContent"]
const _hoisted_25 = { class: "q-my-none" }
const _hoisted_26 = ["textContent"]
const _hoisted_27 = { class: "text-body2" }
const _hoisted_28 = ["textContent"]
const _hoisted_29 = ["textContent"]
const _hoisted_30 = ["textContent"]
const _hoisted_31 = { class: "row q-mt-md" }
const _hoisted_32 = ["textContent"]
const _hoisted_33 = ["textContent"]
const _hoisted_34 = ["textContent"]

return function render(_ctx, _cache) {
  const _component_center = _resolveComponent("center")
  const _component_q_badge = _resolveComponent("q-badge")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_card = _resolveComponent("q-card")
  const _component_qrcode_vue = _resolveComponent("qrcode-vue")
  const _component_q_responsive = _resolveComponent("q-responsive")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock(_Fragment, null, [
    _createVNode(_component_q_card, {
      class: "fixed-center q-pa-xl",
      style: _normalizeStyle({ width: _ctx.$q.screen.lt.sm ? '100%' : '600px' })
    }, {
      default: _withCtx(() => [
        (!_ctx.numbers.completed)
          ? (_openBlock(), _createBlock(_component_q_card_section, {
              key: 0,
              class: "q-pa-none"
            }, {
              default: _withCtx(() => [
                _createVNode(_component_center, null, {
                  default: _withCtx(() => [
                    _createElementVNode("h3", _hoisted_1, [
                      _createElementVNode("span", {
                        textContent: _toDisplayString(_ctx.numbers.name)
                      }, null, 8 /* PROPS */, _hoisted_2)
                    ])
                  ]),
                  _: 1 /* STABLE */
                }),
                _createElementVNode("div", _hoisted_3, [
                  _createElementVNode("div", _hoisted_4, [
                    _createVNode(_component_q_badge, {
                      outline: "",
                      size: "xl",
                      color: "secondary"
                    }, {
                      default: _withCtx(() => [
                        _createElementVNode("div", _hoisted_5, [
                          _cache[0] || (_cache[0] = _createTextVNode(" Closing date: ", -1 /* CACHED */)),
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.numbers.closing_date)
                          }, null, 8 /* PROPS */, _hoisted_6)
                        ])
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _createElementVNode("div", _hoisted_7, [
                    _createVNode(_component_q_badge, {
                      outline: "",
                      size: "xl",
                      color: "secondary"
                    }, {
                      default: _withCtx(() => [
                        _createElementVNode("div", _hoisted_8, [
                          _cache[1] || (_cache[1] = _createTextVNode(" Max Buy In: ", -1 /* CACHED */)),
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.numbers.buy_in_max)
                          }, null, 8 /* PROPS */, _hoisted_9),
                          _cache[2] || (_cache[2] = _createTextVNode(" sats ", -1 /* CACHED */))
                        ])
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _createElementVNode("div", _hoisted_10, [
                    _createVNode(_component_q_badge, {
                      outline: "",
                      size: "xl",
                      color: "secondary"
                    }, {
                      default: _withCtx(() => [
                        _createElementVNode("div", _hoisted_11, [
                          _cache[3] || (_cache[3] = _createTextVNode(" Fee: ", -1 /* CACHED */)),
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.numbers.haircut)
                          }, null, 8 /* PROPS */, _hoisted_12),
                          _cache[4] || (_cache[4] = _createTextVNode(" % ", -1 /* CACHED */))
                        ])
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _createElementVNode("div", _hoisted_13, [
                    _createVNode(_component_q_badge, {
                      outline: "",
                      size: "xl",
                      color: "secondary"
                    }, {
                      default: _withCtx(() => [
                        _createElementVNode("div", _hoisted_14, [
                          _cache[5] || (_cache[5] = _createTextVNode(" Odds: ", -1 /* CACHED */)),
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.numbers.odds)
                          }, null, 8 /* PROPS */, _hoisted_15),
                          _cache[6] || (_cache[6] = _createTextVNode("-1 ", -1 /* CACHED */))
                        ])
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _createElementVNode("div", _hoisted_16, [
                    _createVNode(_component_q_badge, {
                      onClick: $event => (_ctx.algorithm = true),
                      outline: "",
                      size: "xl",
                      color: "secondary"
                    }, {
                      default: _withCtx(() => [...(_cache[7] || (_cache[7] = [
                        _createElementVNode("div", { class: "text-subtitle1 cursor-pointer" }, "Block hash algorithm", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["onClick"])
                  ])
                ]),
                _createElementVNode("div", {
                  onKeydown: _withKeys(_withModifiers(_ctx.joinGame, ["prevent"]), ["enter"]),
                  class: "q-gutter-md"
                }, [
                  (_ctx.closing)
                    ? (_openBlock(), _createBlock(_component_center, {
                        key: 0,
                        class: "q-pt-lg"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_badge, {
                            outline: "",
                            size: "xl",
                            color: "white"
                          }, {
                            default: _withCtx(() => [...(_cache[8] || (_cache[8] = [
                              _createElementVNode("div", { class: "text-subtitle1" }, " Game Closing within 30mins, no more bets! ", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _: 1 /* STABLE */
                      }))
                    : (_openBlock(), _createElementBlock("div", _hoisted_18, [
                        _createElementVNode("div", _hoisted_19, [
                          _createVNode(_component_q_input, {
                            label: "Bet amount",
                            type: "number",
                            modelValue: _ctx.amount,
                            "onUpdate:modelValue": $event => ((_ctx.amount) = $event),
                            modelModifiers: { number: true },
                            readonly: _ctx.saving || _ctx.qr.show,
                            required: ""
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[9] || (_cache[9] = [
                                  _createTextVNode("amount sats to bet", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "readonly"])
                        ]),
                        _createElementVNode("div", _hoisted_20, [
                          _createVNode(_component_q_input, {
                            label: "Number",
                            modelValue: _ctx.number,
                            "onUpdate:modelValue": $event => ((_ctx.number) = $event),
                            modelModifiers: { number: true },
                            type: "number",
                            required: "",
                            readonly: _ctx.saving || _ctx.qr.show
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [
                                  _cache[10] || (_cache[10] = _createTextVNode("number to bet on (between 0 and ", -1 /* CACHED */)),
                                  _createElementVNode("span", {
                                    textContent: _toDisplayString(_ctx.numbers.odds - 1)
                                  }, null, 8 /* PROPS */, _hoisted_21),
                                  _cache[11] || (_cache[11] = _createTextVNode(")", -1 /* CACHED */))
                                ]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "readonly"])
                        ]),
                        _createElementVNode("div", _hoisted_22, [
                          _createVNode(_component_q_input, {
                            label: "Your LNadress",
                            type: "text",
                            modelValue: _ctx.lnaddress,
                            "onUpdate:modelValue": $event => ((_ctx.lnaddress) = $event),
                            readonly: _ctx.saving || _ctx.qr.show,
                            required: ""
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[12] || (_cache[12] = [
                                  _createTextVNode("your lightning address", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "readonly"])
                        ])
                      ])),
                  _createVNode(_component_q_btn, {
                    outline: "",
                    class: "q-mt-lg",
                    disable: _ctx.closing,
                    loading: _ctx.saving,
                    type: "button",
                    onClick: _ctx.joinGame
                  }, {
                    default: _withCtx(() => [...(_cache[13] || (_cache[13] = [
                      _createTextVNode("Join numbers game", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["disable", "loading", "onClick"]),
                  _createVNode(_component_q_btn, {
                    class: "q-ml-lg q-mt-md",
                    unelevated: "",
                    dense: "",
                    size: "col-md-5",
                    icon: "link",
                    color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5',
                    onClick: _ctx.copyText
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_tooltip, null, {
                        default: _withCtx(() => [...(_cache[14] || (_cache[14] = [
                          _createTextVNode("Copy numbers link", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["color", "onClick"]),
                  _createVNode(_component_q_btn, {
                    class: "q-ml-lg q-mt-md",
                    unelevated: "",
                    dense: "",
                    size: "col-md-5",
                    icon: "help",
                    color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5'
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_tooltip, null, {
                        default: _withCtx(() => [...(_cache[15] || (_cache[15] = [
                          _createTextVNode("This is a provably fair numbers game. ", -1 /* CACHED */),
                          _createElementVNode("br", null, null, -1 /* CACHED */),
                          _createElementVNode("br", null, null, -1 /* CACHED */),
                          _createTextVNode("Instead of the number oracle being sourced from something like a newspaper it uses bitcoin blocks. ", -1 /* CACHED */),
                          _createElementVNode("br", null, null, -1 /* CACHED */),
                          _createTextVNode("Pick your number, the amount of sats to bet and your LNaddress and pay the invoice to join. ", -1 /* CACHED */),
                          _createElementVNode("br", null, null, -1 /* CACHED */),
                          _createTextVNode("On the closing date the last block hash will be used to determine the winning number. ", -1 /* CACHED */),
                          _createElementVNode("br", null, null, -1 /* CACHED */),
                          _createTextVNode("(minus the registration fee)", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["color"])
                ], 40 /* PROPS, NEED_HYDRATION */, _hoisted_17)
              ]),
              _: 1 /* STABLE */
            }))
          : (_openBlock(), _createBlock(_component_q_card_section, {
              key: 1,
              class: "q-pa-none"
            }, {
              default: _withCtx(() => [
                _createVNode(_component_center, null, {
                  default: _withCtx(() => [
                    _cache[18] || (_cache[18] = _createElementVNode("h2", { class: "q-my-none" }, "Game Complete", -1 /* CACHED */)),
                    _createElementVNode("h4", _hoisted_23, [
                      _cache[16] || (_cache[16] = _createTextVNode(" Winning Number:", -1 /* CACHED */)),
                      _createElementVNode("span", {
                        textContent: _toDisplayString(_ctx.numbers.block_number)
                      }, null, 8 /* PROPS */, _hoisted_24)
                    ]),
                    _createElementVNode("strong", _hoisted_25, [
                      _cache[17] || (_cache[17] = _createTextVNode(" Block:", -1 /* CACHED */)),
                      _createElementVNode("span", {
                        textContent: _toDisplayString(_ctx.numbers.block_hash)
                      }, null, 8 /* PROPS */, _hoisted_26)
                    ]),
                    _createVNode(_component_q_icon, {
                      color: "teal",
                      name: "check",
                      size: "30em"
                    })
                  ]),
                  _: 1 /* STABLE */
                })
              ]),
              _: 1 /* STABLE */
            }))
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["style"]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.qr.show,
      "onUpdate:modelValue": $event => ((_ctx.qr.show) = $event),
      onBeforeHide: _ctx.unsubscribe,
      position: "top"
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
          default: _withCtx(() => [
            _createVNode(_component_center, null, {
              default: _withCtx(() => [
                _cache[21] || (_cache[21] = _createElementVNode("p", null, "Pay this invoice to join the game", -1 /* CACHED */)),
                _createElementVNode("p", _hoisted_27, [
                  _createElementVNode("span", {
                    textContent: _toDisplayString(_ctx.qr.address)
                  }, null, 8 /* PROPS */, _hoisted_28),
                  _cache[19] || (_cache[19] = _createElementVNode("br", null, null, -1 /* CACHED */)),
                  _createElementVNode("span", {
                    textContent: _toDisplayString(_ctx.qr.buy_in)
                  }, null, 8 /* PROPS */, _hoisted_29),
                  _cache[20] || (_cache[20] = _createTextVNode(" sats · Number ", -1 /* CACHED */)),
                  _createElementVNode("span", {
                    textContent: _toDisplayString(_ctx.qr.block_number)
                  }, null, 8 /* PROPS */, _hoisted_30)
                ])
              ]),
              _: 1 /* STABLE */
            }),
            _createVNode(_component_q_responsive, {
              ratio: 1,
              class: "q-mx-xl q-mb-xl"
            }, {
              default: _withCtx(() => [
                _createVNode(_component_qrcode_vue, {
                  value: _ctx.qr.payment_request,
                  size: 360,
                  margin: 3,
                  class: "rounded-borders"
                }, null, 8 /* PROPS */, ["value"])
              ]),
              _: 1 /* STABLE */
            }),
            _createElementVNode("div", _hoisted_31, [
              _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                flat: "",
                color: "grey",
                class: "q-mr-auto"
              }, {
                default: _withCtx(() => [...(_cache[22] || (_cache[22] = [
                  _createTextVNode("Close", -1 /* CACHED */)
                ]))]),
                _: 1 /* STABLE */
              })), [
                [_directive_close_popup]
              ])
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onBeforeHide"]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.algorithm,
      "onUpdate:modelValue": $event => ((_ctx.algorithm) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
          default: _withCtx(() => [
            _createElementVNode("code", null, [
              _cache[23] || (_cache[23] = _createTextVNode(" block_hash = (from last block ", -1 /* CACHED */)),
              _createElementVNode("span", {
                textContent: _toDisplayString(_ctx.numbers.closing_date)
              }, null, 8 /* PROPS */, _hoisted_32),
              _cache[24] || (_cache[24] = _createTextVNode(")", -1 /* CACHED */)),
              _cache[25] || (_cache[25] = _createElementVNode("br", null, null, -1 /* CACHED */)),
              _cache[26] || (_cache[26] = _createTextVNode(" tail_hex = block_hash[-6:] ", -1 /* CACHED */)),
              _cache[27] || (_cache[27] = _createElementVNode("br", null, null, -1 /* CACHED */)),
              _cache[28] || (_cache[28] = _createTextVNode(" tail_decimal = int(tail_hex, 16)", -1 /* CACHED */)),
              _cache[29] || (_cache[29] = _createElementVNode("br", null, null, -1 /* CACHED */)),
              _cache[30] || (_cache[30] = _createTextVNode(" block_number = tail_decimal % ", -1 /* CACHED */)),
              _createElementVNode("span", {
                textContent: _toDisplayString(_ctx.numbers.odds)
              }, null, 8 /* PROPS */, _hoisted_33),
              _cache[31] || (_cache[31] = _createTextVNode(" (odds being ", -1 /* CACHED */)),
              _createElementVNode("span", {
                textContent: _toDisplayString(_ctx.numbers.odds)
              }, null, 8 /* PROPS */, _hoisted_34),
              _cache[32] || (_cache[32] = _createTextVNode("-1)", -1 /* CACHED */)),
              _cache[33] || (_cache[33] = _createElementVNode("br", null, null, -1 /* CACHED */))
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.paymentTick,
      "onUpdate:modelValue": $event => ((_ctx.paymentTick) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_icon, {
          name: "check",
          "transition-show": "fade",
          class: "text-light-green",
          size: "min(90vw, 40em)"
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
  ], 64 /* STABLE_FRAGMENT */))
}
})()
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

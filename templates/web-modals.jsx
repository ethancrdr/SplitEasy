// web-modals.jsx — overlays: Add expense, Create trip, Record payment, Expense detail, Invite
// Reuses window globals from spliteasy-ui.jsx, web-shell.jsx

function Modal({ children, onClose, wide }) {
  return (
    <div className="se-overlay" onClick={onClose}>
      <div className={wide ? 'se-modal se-modal-wide' : 'se-modal'} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function ModalHead({ title, onClose }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: `1px solid ${SE.line}` }}>
      <h2 className="se-disp" style={{ margin: 0, fontSize: 20, fontWeight: 600, color: SE.ink }}>{title}</h2>
      <button className="se-iconbtn" onClick={onClose} style={{ width: 38, height: 38, background: SE.bg }}><Icon name="close" size={20} color={SE.ink} sw={2.2} /></button>
    </div>
  );
}

function FieldLabel({ children }) { return <div style={{ fontSize: 13, fontWeight: 800, color: SE.ink2, margin: '0 0 9px' }}>{children}</div>; }

// ── ADD EXPENSE ──────────────────────────────────────────────
function AddExpenseModal() {
  const { nav, go } = useNav();
  const trip = tripById(nav.tripId) || TRIPS[0];
  const people = trip.people;
  const [payer, setPayer] = React.useState('ana');
  const [mode, setMode] = React.useState('eq');
  const [active, setActive] = React.useState(people.reduce((a, p) => (a[p] = true, a), {}));
  const onCount = people.filter((p) => active[p]).length;
  const each = onCount ? Math.round(3200 / onCount) : 0;
  const close = () => go({ modal: null });

  return (
    <Modal onClose={close} wide>
      <ModalHead title="Nuevo gasto" onClose={close} />
      <div className="se-modalbody">
        {/* amount */}
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: SE.bg, padding: '6px 13px', borderRadius: rr(11), marginBottom: 12, cursor: 'pointer' }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: SE.ink }}>🇲🇽 {trip.currency}</span>
            <Icon name="chevronD" size={15} color={SE.ink3} sw={2.4} />
          </div>
          <div className="se-num" style={{ fontSize: 52, fontWeight: 600, color: SE.ink, letterSpacing: '-1px' }}>
            <span style={{ color: SE.ink3, fontWeight: 500 }}>{trip.symbol}</span>3,200
          </div>
        </div>

        {/* name + category */}
        <FieldLabel>Concepto</FieldLabel>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: SE.bg, borderRadius: rr(15), padding: '13px 15px', marginBottom: 18 }}>
          <CatTile icon="fork" tint="#FFE9E5" color={SE.coral} size={38} r={12} />
          <input defaultValue="Cena en Hartwood" style={{ flex: 1, border: 'none', background: 'transparent', fontSize: 16, fontWeight: 700, color: SE.ink, outline: 'none', fontFamily: 'Nunito' }} />
          <Icon name="tag" size={18} color={SE.ink3} sw={2} />
        </div>

        {/* payer */}
        <FieldLabel>¿Quién pagó?</FieldLabel>
        <div style={{ display: 'flex', gap: 14, marginBottom: 20, flexWrap: 'wrap' }}>
          {people.map((w) => {
            const on = w === payer;
            return (
              <button key={w} onClick={() => setPayer(w)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: 0 }}>
                <div style={{ borderRadius: 40, padding: 2, background: on ? SE.mint : 'transparent' }}>
                  <div style={{ borderRadius: 40, padding: 2, background: '#fff' }}><Avatar who={w} size={46} /></div>
                </div>
                <span style={{ fontSize: 12, fontWeight: on ? 800 : 600, color: on ? SE.ink : SE.ink3 }}>{PEOPLE[w].name}</span>
              </button>
            );
          })}
        </div>

        {/* split mode */}
        <FieldLabel>¿Cómo se divide?</FieldLabel>
        <div style={{ marginBottom: 18 }}>
          <Segmented small active={mode} options={[
            { id: 'eq', label: 'Igual', icon: 'equal' }, { id: 'amt', label: 'Montos', icon: 'coins' },
            { id: 'pct', label: '%', icon: 'percent' }, { id: 'sh', label: 'Partes', icon: 'users' },
          ]} />
          <div style={{ display: 'flex', gap: 6, marginTop: -38, position: 'relative', zIndex: 2, opacity: 0, pointerEvents: 'none' }} />
        </div>
        {/* clickable seg overlay */}
        <div style={{ display: 'flex', gap: 6, marginTop: -52, marginBottom: 18, position: 'relative', zIndex: 2 }}>
          {['eq', 'amt', 'pct', 'sh'].map((m) => <button key={m} onClick={() => setMode(m)} style={{ flex: 1, height: 44, background: 'transparent', border: 'none', cursor: 'pointer' }} />)}
        </div>

        {/* participants */}
        <div style={{ background: SE.bg, borderRadius: rr(16), padding: '6px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0 8px', borderBottom: `1px solid ${SE.line}` }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: SE.ink2 }}>Entre {onCount} {onCount === 1 ? 'persona' : 'personas'}</span>
            {mode === 'eq' && <span style={{ fontSize: 13, fontWeight: 800, color: SE.mintDk }}>{fmt(each, trip.symbol)} c/u</span>}
          </div>
          {people.map((w) => {
            const on = active[w];
            return (
              <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0' }}>
                <button onClick={() => setActive({ ...active, [w]: !on })} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                  <div style={{ width: 24, height: 24, borderRadius: 8, background: on ? SE.mint : '#fff', border: on ? 'none' : `2px solid ${SE.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {on && <Icon name="check" size={15} color="#fff" sw={3} />}
                  </div>
                </button>
                <Avatar who={w} size={34} />
                <span style={{ flex: 1, fontSize: 15, fontWeight: 700, color: on ? SE.ink : SE.ink3 }}>{PEOPLE[w].name}</span>
                <span className="se-num" style={{ fontSize: 15, fontWeight: 600, color: on ? SE.ink : SE.ink3 }}>{on ? (mode === 'pct' ? Math.round(100 / onCount) + '%' : mode === 'sh' ? '×1' : fmt(each, trip.symbol)) : '—'}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="se-modalfoot">
        <button className="se-ghostbtn" style={{ width: 'auto', flex: '0 0 auto' }} onClick={close}>Cancelar</button>
        <button className="se-cta" style={{ flex: 1 }} onClick={close}>Guardar gasto</button>
      </div>
    </Modal>
  );
}

// ── CREATE TRIP ──────────────────────────────────────────────
function CreateTripModal() {
  const { go } = useNav();
  const emojis = ['🏝️', '🗼', '⛰️', '🏖️', '🎿', '🚐', '🎪', '🏕️'];
  const [emoji, setEmoji] = React.useState('🏝️');
  const [members, setMembers] = React.useState(['you', 'ana', 'carlos']);
  const close = () => go({ modal: null });
  return (
    <Modal onClose={close}>
      <ModalHead title="Nuevo viaje" onClose={close} />
      <div className="se-modalbody">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
          <div style={{ width: 84, height: 84, borderRadius: rr(26), background: SE.mintSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42 }}>{emoji}</div>
        </div>
        <div style={{ display: 'flex', gap: 9, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 22 }}>
          {emojis.map((e) => (
            <button key={e} onClick={() => setEmoji(e)} style={{ width: 42, height: 42, borderRadius: rr(13), background: e === emoji ? SE.mint : SE.bg, border: 'none', cursor: 'pointer', fontSize: 20, boxShadow: e === emoji ? '0 6px 14px rgba(31,201,160,.35)' : 'none' }}>{e}</button>
          ))}
        </div>

        <FieldLabel>Nombre del viaje</FieldLabel>
        <div style={{ background: SE.bg, borderRadius: rr(15), padding: '14px 16px', marginBottom: 18 }}>
          <input defaultValue="Tulum Crew" autoFocus style={{ width: '100%', border: 'none', background: 'transparent', fontSize: 16, fontWeight: 700, color: SE.ink, outline: 'none', fontFamily: 'Nunito' }} />
        </div>

        <FieldLabel>Moneda principal</FieldLabel>
        <div style={{ background: SE.bg, borderRadius: rr(15), padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18, cursor: 'pointer' }}>
          <span style={{ fontSize: 22 }}>🇲🇽</span>
          <div style={{ flex: 1 }}><div style={{ fontSize: 15.5, fontWeight: 800, color: SE.ink }}>Peso mexicano · MXN</div></div>
          <Icon name="chevron" size={18} color={SE.ink3} sw={2.2} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: SE.ink2 }}>Miembros · {members.length}</span>
        </div>
        <div style={{ background: SE.bg, borderRadius: rr(16), padding: '4px 16px' }}>
          {members.map((w, i) => (
            <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderBottom: `1px solid ${SE.line}` }}>
              <Avatar who={w} size={36} />
              <span style={{ flex: 1, fontSize: 15, fontWeight: 700, color: SE.ink }}>{PEOPLE[w].name}</span>
              {w === 'you' ? <span style={{ fontSize: 11, fontWeight: 800, color: SE.mintDk, background: SE.mintSoft, padding: '5px 9px', borderRadius: rr(9) }}>Tú</span>
                : <button onClick={() => setMembers(members.filter((m) => m !== w))} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><Icon name="close" size={16} color={SE.ink3} sw={2.2} /></button>}
            </div>
          ))}
          <button onClick={() => { const next = ['sofia', 'diego', 'mara'].find((p) => !members.includes(p)); if (next) setMembers([...members, next]); }}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', background: 'none', border: 'none', cursor: 'pointer', width: '100%' }}>
            <div style={{ width: 36, height: 36, borderRadius: 36, border: `2px dashed ${SE.mintTint}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="plus" size={18} color={SE.mintDk} sw={2.4} /></div>
            <span style={{ fontSize: 14.5, fontWeight: 800, color: SE.mintDk }}>Agregar persona</span>
          </button>
        </div>
      </div>
      <div className="se-modalfoot">
        <button className="se-cta" style={{ flex: 1 }} onClick={close}>Crear viaje</button>
      </div>
    </Modal>
  );
}

// ── RECORD PAYMENT ───────────────────────────────────────────
function RecordPaymentModal() {
  const { nav, go } = useNav();
  const trip = tripById(nav.tripId) || TRIPS[0];
  const { from = 'diego', to = 'ana', amount = 1280 } = nav.modal;
  const [method, setMethod] = React.useState('transfer');
  const close = () => go({ modal: null });
  return (
    <Modal onClose={close}>
      <ModalHead title="Registrar pago" onClose={close} />
      <div className="se-modalbody">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 18 }}>
          <div style={{ textAlign: 'center' }}><Avatar who={from} size={56} /><div style={{ fontSize: 13, fontWeight: 800, color: SE.ink, marginTop: 7 }}>{PEOPLE[from].name}</div></div>
          <div style={{ width: 44, height: 44, borderRadius: 44, background: SE.mint, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 6px 22px', boxShadow: '0 8px 18px rgba(31,201,160,.4)' }}><Icon name="arrowR" size={22} color="#fff" sw={2.4} /></div>
          <div style={{ textAlign: 'center' }}><Avatar who={to} size={56} /><div style={{ fontSize: 13, fontWeight: 800, color: SE.ink, marginTop: 7 }}>{PEOPLE[to].name}</div></div>
        </div>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: SE.ink3 }}>Monto a pagar</div>
          <div className="se-num" style={{ fontSize: 46, fontWeight: 600, color: SE.ink, marginTop: 2 }}><span style={{ color: SE.ink3, fontWeight: 500 }}>{trip.symbol}</span>{amount.toLocaleString('en-US')}</div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: SE.mintDk }}>Salda toda la deuda con {PEOPLE[to].name} ✓</div>
        </div>
        <FieldLabel>Método</FieldLabel>
        <div style={{ marginBottom: 4 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ id: 'cash', label: 'Efectivo', icon: 'coins' }, { id: 'transfer', label: 'Transferencia', icon: 'swap' }, { id: 'other', label: 'Otro', icon: 'tag' }].map((o) => {
              const on = o.id === method;
              return (
                <button key={o.id} onClick={() => setMethod(o.id)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '12px 8px', borderRadius: rr(13), background: on ? SE.mintSoft : SE.bg, border: on ? `2px solid ${SE.mint}` : '2px solid transparent', cursor: 'pointer' }}>
                  <Icon name={o.icon} size={17} color={on ? SE.mintDk : SE.ink3} sw={2.2} />
                  <span style={{ fontSize: 13.5, fontWeight: 800, color: on ? SE.ink : SE.ink3 }}>{o.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="se-modalfoot">
        <button className="se-cta" style={{ flex: 1 }} onClick={close}><Icon name="check" size={19} color="#fff" sw={2.6} /> Marcar como pagado</button>
      </div>
    </Modal>
  );
}

// ── EXPENSE DETAIL ───────────────────────────────────────────
function ExpenseDetailModal() {
  const { nav, go } = useNav();
  const trip = tripById(nav.modal.tripId) || TRIPS[0];
  const e = (EXPENSES[trip.id] || []).find((x) => x.id === nav.modal.id) || EXPENSES.tulum[0];
  const c = CATS[e.cat];
  const each = Math.round(e.amount / trip.people.length);
  const close = () => go({ modal: null });
  return (
    <Modal onClose={close}>
      <ModalHead title="Detalle del gasto" onClose={close} />
      <div className="se-modalbody">
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <CatTile icon={c.icon} tint={c.tint} color={c.color} size={62} r={20} />
          <div className="se-disp" style={{ fontSize: 22, fontWeight: 600, color: SE.ink, marginTop: 12 }}>{e.title}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: SE.ink3, marginTop: 3 }}>{e.when} · {c.label}</div>
          <div className="se-num" style={{ fontSize: 40, fontWeight: 600, color: SE.ink, marginTop: 10 }}>{fmt(e.amount, trip.symbol)}<span style={{ fontSize: 16, fontWeight: 500, color: SE.ink3, marginLeft: 6 }}>{trip.currency}</span></div>
        </div>
        <div style={{ background: SE.bg, borderRadius: rr(15), padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <Avatar who={e.payer} size={38} />
          <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 700, color: SE.ink3 }}>Pagado por</div><div style={{ fontSize: 15.5, fontWeight: 800, color: SE.ink }}>{PEOPLE[e.payer].name}</div></div>
          <span style={{ fontSize: 12, fontWeight: 800, color: SE.mintDk, background: SE.mintSoft, padding: '6px 11px', borderRadius: rr(10) }}>{e.split}</span>
        </div>
        <FieldLabel>Reparto · {fmt(each, trip.symbol)} c/u</FieldLabel>
        <div style={{ background: SE.bg, borderRadius: rr(16), padding: '4px 16px' }}>
          {trip.people.map((w, i) => (
            <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i === trip.people.length - 1 ? 'none' : `1px solid ${SE.line}` }}>
              <Avatar who={w} size={34} />
              <span style={{ flex: 1, fontSize: 15, fontWeight: 700, color: SE.ink }}>{PEOPLE[w].name}</span>
              <span className="se-num" style={{ fontSize: 15, fontWeight: 600, color: SE.ink2 }}>{fmt(each, trip.symbol)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="se-modalfoot">
        <button className="se-ghostbtn" style={{ flex: 1 }} onClick={close}><Icon name="tag" size={18} color={SE.ink} sw={2} /> Editar</button>
        <button className="se-dangerbtn" style={{ flex: 1 }} onClick={close}><Icon name="close" size={18} color={SE.coral} sw={2.4} /> Borrar</button>
      </div>
    </Modal>
  );
}

// ── INVITE ───────────────────────────────────────────────────
function InviteModal() {
  const { nav, go } = useNav();
  const trip = tripById(nav.tripId) || TRIPS[0];
  const close = () => go({ modal: null });
  const status = { you: ['Tú · admin', SE.ink2, SE.line], ana: ['Unido', SE.mintDk, SE.mintSoft], carlos: ['Unido', SE.mintDk, SE.mintSoft], sofia: ['Pendiente', SE.amber, '#FFF4DF'], mara: ['Pendiente', SE.amber, '#FFF4DF'], diego: ['Unido', SE.mintDk, SE.mintSoft] };
  return (
    <Modal onClose={close}>
      <ModalHead title="Invitar al crew" onClose={close} />
      <div className="se-modalbody">
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: rr(20), background: SE.mintSoft, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="users" size={32} color={SE.mintDk} sw={2} /></div>
          <div className="se-disp" style={{ fontSize: 20, fontWeight: 600, color: SE.ink, marginTop: 12 }}>Suma a tu gente</div>
          <p style={{ fontSize: 14, fontWeight: 600, color: SE.ink3, margin: '6px auto 0', maxWidth: 300, lineHeight: 1.45 }}>Comparte el link o el código y todos verán los gastos en tiempo real.</p>
        </div>
        <div style={{ background: SE.bg, borderRadius: rr(16), padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ flex: 1 }}><div style={{ fontSize: 11.5, fontWeight: 800, color: SE.ink3, textTransform: 'uppercase', letterSpacing: '.4px' }}>Código del viaje</div><div className="se-disp" style={{ fontSize: 24, fontWeight: 600, color: SE.ink, letterSpacing: '2px', marginTop: 2 }}>TULUM-4F9</div></div>
          <button className="se-ghostbtn" style={{ width: 'auto' }}>Copiar</button>
        </div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
          <button className="se-cta" style={{ flex: 1 }}><Icon name="swap" size={18} color="#fff" sw={2.2} /> Compartir link</button>
          <button className="se-iconbtn" style={{ width: 52 }}><Icon name="camera" size={22} color={SE.ink} sw={2} /></button>
        </div>
        <FieldLabel>En este viaje · {trip.people.length}</FieldLabel>
        <div style={{ background: SE.bg, borderRadius: rr(16), padding: '4px 16px' }}>
          {trip.people.map((w, i) => {
            const [t, col, bg] = status[w] || ['Unido', SE.mintDk, SE.mintSoft];
            return (
              <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i === trip.people.length - 1 ? 'none' : `1px solid ${SE.line}` }}>
                <Avatar who={w} size={38} />
                <span style={{ flex: 1, fontSize: 15, fontWeight: 700, color: SE.ink }}>{PEOPLE[w].name}</span>
                <span style={{ fontSize: 11.5, fontWeight: 800, color: col, background: bg, padding: '5px 10px', borderRadius: rr(9) }}>{t}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

// ── dispatcher ───────────────────────────────────────────────
function ModalHost() {
  const { nav } = useNav();
  const m = nav.modal;
  if (!m) return null;
  const type = typeof m === 'string' ? m : m.type;
  if (type === 'addExpense') return <AddExpenseModal />;
  if (type === 'createTrip') return <CreateTripModal />;
  if (type === 'pay') return <RecordPaymentModal />;
  if (type === 'expense') return <ExpenseDetailModal />;
  if (type === 'invite') return <InviteModal />;
  return null;
}

Object.assign(window, { Modal, ModalHost });

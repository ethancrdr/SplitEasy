// web-screens.jsx — main views: Home, Trip detail, Saldos, Perfil, Actividad + empty states
// Reuses window globals from spliteasy-ui.jsx and web-shell.jsx

// ── HOME ─────────────────────────────────────────────────────
function WebTripCard({ trip }) {
  const { go } = useNav();
  return (
    <Card hover onClick={() => go({ view: 'trip', tripId: trip.id, tab: 'exp' })} style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <div style={{ width: 56, height: 56, borderRadius: rr(16), background: trip.tint, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>{trip.emoji}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="se-disp" style={{ fontSize: 18, fontWeight: 600, color: SE.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{trip.name}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: SE.ink3, marginTop: 2 }}>{trip.sub}</div>
        </div>
        <BalanceTag kind={trip.kind} amount={trip.balance} symbol={trip.symbol} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 18 }}>
        <AvatarStack people={trip.people} size={28} max={5} />
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12.5, fontWeight: 700, color: SE.ink3 }}>Gastado {fmt(trip.total, trip.symbol)}</span>
      </div>
      <div style={{ height: 7, borderRadius: 7, background: SE.line, marginTop: 12, overflow: 'hidden' }}>
        <div style={{ width: trip.pct + '%', height: '100%', borderRadius: 7, background: trip.kind === 'owe' ? SE.coral : trip.kind === 'settled' ? SE.ink3 : SE.mint }} />
      </div>
    </Card>
  );
}

function HomeView() {
  const { go } = useNav();
  return (
    <div className="se-page">
      <div className="se-pagehead">
        <div>
          <div style={{ fontSize: 15, color: SE.ink3, fontWeight: 700 }}>Hola, Diego 👋</div>
          <h1 className="se-disp" style={{ margin: '2px 0 0', fontSize: 32, fontWeight: 600, color: SE.ink, letterSpacing: '-.4px' }}>Tus viajes</h1>
        </div>
        <button className="se-cta" onClick={() => go({ modal: 'createTrip' })}>
          <Icon name="plus" size={20} color="#fff" sw={2.6} /> Nuevo viaje
        </button>
      </div>

      {/* hero balance band */}
      <div className="se-herorow">
        <div className="se-hero">
          <div style={{ position: 'absolute', right: -30, top: -30, width: 150, height: 150, borderRadius: 150, background: 'rgba(255,255,255,.12)' }} />
          <div style={{ fontSize: 14, fontWeight: 800, opacity: .92 }}>En total, te deben</div>
          <div className="se-num" style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.05, marginTop: 6 }}>$2,340<span style={{ fontSize: 19, fontWeight: 500, opacity: .8, marginLeft: 7 }}>MXN</span></div>
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <span className="se-herochip">3 viajes activos</span>
            <span className="se-herochip">1 saldo por cobrar</span>
          </div>
        </div>
        <div className="se-herostats">
          <Card style={{ padding: 18, flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: SE.ink3, textTransform: 'uppercase', letterSpacing: '.3px' }}>Te deben</div>
            <div className="se-num" style={{ fontSize: 26, fontWeight: 600, color: SE.mintDk, marginTop: 3 }}>$4,680</div>
          </Card>
          <Card style={{ padding: 18, flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: SE.coral, textTransform: 'uppercase', letterSpacing: '.3px' }}>Debes</div>
            <div className="se-num" style={{ fontSize: 26, fontWeight: 600, color: SE.coral, marginTop: 3 }}>€85</div>
          </Card>
        </div>
      </div>

      <div style={{ marginTop: 34 }}>
        <SectionTitle action="Ver archivados">Activos</SectionTitle>
        <div className="se-cardgrid">
          {TRIPS.map((t) => <WebTripCard key={t.id} trip={t} />)}
        </div>
      </div>
    </div>
  );
}

// ── TRIP DETAIL ──────────────────────────────────────────────
function WebExpenseRow({ trip, e }) {
  const { go } = useNav();
  const c = CATS[e.cat];
  const owe = e.your < 0;
  return (
    <button className="se-exprow" onClick={() => go({ modal: { type: 'expense', tripId: trip.id, id: e.id } })}>
      <CatTile icon={c.icon} tint={c.tint} color={c.color} size={46} r={14} />
      <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: SE.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.title}</div>
        <div style={{ fontSize: 13, color: SE.ink3, fontWeight: 600, marginTop: 2 }}>{PEOPLE[e.payer].name} pagó · {e.when}</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div className="se-num" style={{ fontSize: 16.5, fontWeight: 600, color: SE.ink }}>{fmt(e.amount, trip.symbol)}</div>
        <div style={{ fontSize: 12, fontWeight: 800, color: owe ? SE.coral : SE.mintDk, marginTop: 1 }}>{owe ? 'Te toca ' : 'Recuperas '}{signed(e.your, trip.symbol)}</div>
      </div>
    </button>
  );
}

function WebSettleRow({ trip, s, last }) {
  const { go } = useNav();
  const isYou = s.to === 'you' || s.from === 'you';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '15px 0', borderBottom: last ? 'none' : `1px solid ${SE.line}` }}>
      <Avatar who={s.from} size={40} />
      <Icon name="arrowR" size={19} color={SE.ink3} sw={2.2} />
      <Avatar who={s.to} size={40} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: SE.ink }}>{PEOPLE[s.from].name} <span style={{ color: SE.ink3, fontWeight: 600 }}>paga a</span> {PEOPLE[s.to].name}</div>
        <div className="se-num" style={{ fontSize: 14, fontWeight: 600, color: SE.ink2, marginTop: 1 }}>{fmt(s.amount, trip.symbol)}</div>
      </div>
      <button className="se-settlebtn" onClick={() => go({ modal: { type: 'pay', tripId: trip.id, from: s.from, to: s.to, amount: s.amount } })}
        style={{ background: s.to === 'you' ? SE.mint : SE.mintSoft, color: s.to === 'you' ? '#fff' : SE.mintDk }}>
        {s.to === 'you' ? 'Cobrar' : 'Saldar'}
      </button>
    </div>
  );
}

function TripView() {
  const { nav, go } = useNav();
  const trip = tripById(nav.tripId) || TRIPS[0];
  const tab = nav.tab || 'exp';
  const expenses = EXPENSES[trip.id] || [];
  const settles = SETTLEMENTS[trip.id] || [];
  const empty = expenses.length === 0;

  return (
    <div className="se-page">
      {/* trip header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <button className="se-iconbtn se-backbtn" onClick={() => go({ view: 'home' })}><Icon name="back" size={22} color={SE.ink} sw={2.2} /></button>
        <div style={{ width: 60, height: 60, borderRadius: rr(18), background: trip.tint, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>{trip.emoji}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 className="se-disp" style={{ margin: 0, fontSize: 27, fontWeight: 600, color: SE.ink }}>{trip.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 5 }}>
            <AvatarStack people={trip.people} size={24} max={6} />
            <span style={{ fontSize: 13, fontWeight: 700, color: SE.ink3 }}>{trip.people.length} personas · {trip.currency}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="se-iconbtn" onClick={() => go({ modal: 'invite' })}><Icon name="users" size={20} color={SE.ink} sw={2} /></button>
          <button className="se-cta" onClick={() => go({ modal: 'addExpense' })}><Icon name="plus" size={19} color="#fff" sw={2.6} /> Agregar gasto</button>
        </div>
      </div>

      {/* two-column layout */}
      <div className="se-triplayout">
        {/* main: expenses or settle */}
        <div style={{ minWidth: 0 }}>
          <div className="se-tabs">
            <button onClick={() => go({ view: 'trip', tripId: trip.id, tab: 'exp' })} className={tab === 'exp' ? 'se-tab on' : 'se-tab'}>
              <Icon name="list" size={17} color={tab === 'exp' ? SE.ink : SE.ink3} sw={2.2} /> Gastos
            </button>
            <button onClick={() => go({ view: 'trip', tripId: trip.id, tab: 'bal' })} className={tab === 'bal' ? 'se-tab on' : 'se-tab'}>
              <Icon name="swap" size={17} color={tab === 'bal' ? SE.ink : SE.ink3} sw={2.2} /> Saldos
            </button>
          </div>

          {tab === 'exp' && (empty ? <TripEmptyWeb trip={trip} /> : (
            <Card style={{ padding: '6px 20px', marginTop: 16 }}>
              {expenses.map((e, i) => (
                <div key={e.id} style={{ borderBottom: i === expenses.length - 1 ? 'none' : `1px solid ${SE.line}` }}>
                  <WebExpenseRow trip={trip} e={e} />
                </div>
              ))}
            </Card>
          ))}

          {tab === 'bal' && (trip.kind === 'settled' ? <SettledWeb trip={trip} /> : (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: SE.ink2, marginBottom: 12, padding: '0 2px' }}>
                Simplificamos las deudas en <b style={{ color: SE.mintDk }}>{settles.length} pagos</b> ✨
              </div>
              <Card style={{ padding: '4px 20px' }}>
                {settles.map((s, i) => <WebSettleRow key={i} trip={trip} s={s} last={i === settles.length - 1} />)}
              </Card>
            </div>
          ))}
        </div>

        {/* right rail */}
        <div className="se-rail">
          <div className="se-railhero">
            <div style={{ fontSize: 12.5, fontWeight: 800, opacity: .9, textTransform: 'uppercase', letterSpacing: '.3px' }}>Tu saldo en este viaje</div>
            <div className="se-num" style={{ fontSize: 34, fontWeight: 600, marginTop: 4 }}>{trip.kind === 'settled' ? '$0' : signed(trip.balance, trip.symbol)}</div>
            <div style={{ fontSize: 13, fontWeight: 700, opacity: .9, marginTop: 2 }}>{trip.kind === 'owe' ? 'Debes saldar' : trip.kind === 'settled' ? 'Todo en orden 🎉' : 'Por cobrar'}</div>
          </div>
          <Card style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 800, color: SE.ink3, textTransform: 'uppercase', letterSpacing: '.3px' }}>Total del viaje</span>
            </div>
            <div className="se-num" style={{ fontSize: 28, fontWeight: 600, color: SE.ink, marginTop: 4 }}>{fmt(trip.total, trip.symbol)}</div>
            <div style={{ height: 1, background: SE.line, margin: '16px 0' }} />
            <div style={{ fontSize: 13, fontWeight: 800, color: SE.ink2, marginBottom: 12 }}>Miembros</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {trip.people.map((w) => (
                <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <Avatar who={w} size={32} />
                  <span style={{ flex: 1, fontSize: 14.5, fontWeight: 700, color: SE.ink }}>{PEOPLE[w].name}</span>
                  {w === 'you' && <span style={{ fontSize: 11, fontWeight: 800, color: SE.mintDk, background: SE.mintSoft, padding: '4px 9px', borderRadius: rr(9) }}>Tú</span>}
                </div>
              ))}
            </div>
            <button className="se-ghostbtn" onClick={() => go({ modal: 'invite' })} style={{ marginTop: 16 }}>
              <Icon name="plus" size={17} color={SE.mintDk} sw={2.4} /> Invitar al crew
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function TripEmptyWeb({ trip }) {
  const { go } = useNav();
  return (
    <Card style={{ padding: '54px 30px', marginTop: 16, textAlign: 'center' }}>
      <div style={{ width: 96, height: 96, borderRadius: rr(30), background: SE.mintSoft, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <Icon name="receipt" size={44} color={SE.mint} sw={1.8} />
        <div style={{ position: 'absolute', right: -6, bottom: -6, width: 38, height: 38, borderRadius: rr(13), background: SE.mint, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px rgba(31,201,160,.4)' }}><Icon name="plus" size={20} color="#fff" sw={2.6} /></div>
      </div>
      <h3 className="se-disp" style={{ margin: '22px 0 0', fontSize: 22, fontWeight: 600, color: SE.ink }}>Sin gastos todavía</h3>
      <p style={{ fontSize: 15, color: SE.ink3, fontWeight: 600, margin: '8px auto 0', maxWidth: 320, lineHeight: 1.5 }}>Apunta el primer gasto del viaje y empezamos a repartir cuentas al instante.</p>
      <button className="se-cta" style={{ margin: '24px auto 0' }} onClick={() => go({ modal: 'addExpense' })}><Icon name="plus" size={19} color="#fff" sw={2.6} /> Agregar primer gasto</button>
    </Card>
  );
}

function SettledWeb({ trip }) {
  const confetti = [
    { c: SE.mint, l: '8%', t: 30 }, { c: SE.coral, l: '82%', t: 50 }, { c: SE.amber, l: '20%', t: 120 },
    { c: '#9B8CFF', l: '90%', t: 150 }, { c: SE.mint, l: '70%', t: 24 }, { c: SE.coral, l: '40%', t: 180 },
  ];
  return (
    <Card style={{ padding: '54px 30px', marginTop: 16, textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
      {confetti.map((c, i) => <div key={i} style={{ position: 'absolute', left: c.l, top: c.t, width: 10, height: 14, borderRadius: 3, background: c.c, transform: `rotate(${i * 37}deg)`, opacity: .85 }} />)}
      <div style={{ width: 110, height: 110, borderRadius: rr(36), background: SE.mint, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, boxShadow: '0 16px 36px rgba(31,201,160,.4)', animation: 'se-pop .5s ease' }}>🎉</div>
      <h3 className="se-disp" style={{ margin: '24px 0 0', fontSize: 25, fontWeight: 600, color: SE.ink }}>¡Todo saldado!</h3>
      <p style={{ fontSize: 15, color: SE.ink3, fontWeight: 600, margin: '8px auto 0', maxWidth: 320, lineHeight: 1.5 }}>Nadie le debe nada a nadie en <b style={{ color: SE.ink }}>{trip.name}</b>. Cuentas claras, amistades largas 🤝</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 26, flexWrap: 'wrap' }}>
        <button className="se-ghostbtn" style={{ width: 'auto' }}>Ver resumen</button>
        <button className="se-cta">Compartir 🎈</button>
      </div>
    </Card>
  );
}

// ── SALDOS (global) ──────────────────────────────────────────
function SaldosView() {
  const { go } = useNav();
  return (
    <div className="se-page">
      <div className="se-pagehead"><h1 className="se-disp" style={{ margin: 0, fontSize: 32, fontWeight: 600, color: SE.ink }}>Tus saldos</h1></div>
      <div className="se-herorow">
        <Card style={{ padding: 22, flex: 1, background: SE.mint, color: '#fff', boxShadow: '0 14px 30px rgba(31,201,160,.32)' }}>
          <div style={{ fontSize: 13, fontWeight: 800, opacity: .9, textTransform: 'uppercase', letterSpacing: '.3px' }}>Te deben en total</div>
          <div className="se-num" style={{ fontSize: 38, fontWeight: 600, marginTop: 4 }}>$4,680</div>
        </Card>
        <Card style={{ padding: 22, flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: SE.coral, textTransform: 'uppercase', letterSpacing: '.3px' }}>Debes en total</div>
          <div className="se-num" style={{ fontSize: 38, fontWeight: 600, color: SE.coral, marginTop: 4 }}>€85</div>
        </Card>
      </div>
      <div style={{ marginTop: 34 }}>
        <SectionTitle>Saldos por viaje</SectionTitle>
        <Card style={{ padding: '6px 22px' }}>
          {TRIPS.map((t, i) => (
            <button key={t.id} className="se-exprow" onClick={() => go({ view: 'trip', tripId: t.id, tab: 'bal' })} style={{ borderBottom: i === TRIPS.length - 1 ? 'none' : `1px solid ${SE.line}` }}>
              <div style={{ width: 44, height: 44, borderRadius: rr(13), background: t.tint, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{t.emoji}</div>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div style={{ fontSize: 15.5, fontWeight: 700, color: SE.ink }}>{t.name}</div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: SE.ink3 }}>{t.people.length} personas</div>
              </div>
              <BalanceTag kind={t.kind} amount={t.balance} symbol={t.symbol} />
            </button>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── PERFIL ───────────────────────────────────────────────────
function PerfilView() {
  const rows = [
    { icon: 'user', label: 'Editar perfil' },
    { icon: 'wallet', label: 'Moneda principal', value: 'MXN' },
    { icon: 'bell', label: 'Notificaciones' },
    { icon: 'users', label: 'Amigos frecuentes', value: '12' },
    { icon: 'sun', label: 'Apariencia', value: 'Sistema' },
  ];
  return (
    <div className="se-page">
      <div className="se-pagehead"><h1 className="se-disp" style={{ margin: 0, fontSize: 32, fontWeight: 600, color: SE.ink }}>Perfil</h1></div>
      <Card style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 18, marginTop: 4 }}>
        <Avatar who="diego" size={68} />
        <div style={{ flex: 1 }}>
          <div className="se-disp" style={{ fontSize: 23, fontWeight: 600, color: SE.ink }}>Diego Mora</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: SE.ink3 }}>@diegomora · diego@mail.com</div>
        </div>
        <button className="se-ghostbtn" style={{ width: 'auto' }}>Editar</button>
      </Card>
      <div style={{ marginTop: 22 }}>
        <SectionTitle>Ajustes</SectionTitle>
        <Card style={{ padding: '6px 22px' }}>
          {rows.map((r, i) => (
            <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '15px 0', borderBottom: i === rows.length - 1 ? 'none' : `1px solid ${SE.line}` }}>
              <div style={{ width: 38, height: 38, borderRadius: rr(12), background: SE.mintSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={r.icon} size={19} color={SE.mintDk} sw={2} /></div>
              <span style={{ flex: 1, fontSize: 15.5, fontWeight: 700, color: SE.ink }}>{r.label}</span>
              {r.value && <span style={{ fontSize: 14, fontWeight: 700, color: SE.ink3 }}>{r.value}</span>}
              <Icon name="chevron" size={17} color={SE.ink3} sw={2.2} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── ACTIVIDAD ────────────────────────────────────────────────
function ActividadView() {
  const acts = [
    { who: 'ana', txt: 'agregó **Cena en Hartwood**', sub: 'Tulum Crew · hace 1 h', amt: '$3,200', cat: 'food' },
    { who: 'mara', txt: 'te debe por **Súper y desayunos**', sub: 'Tulum Crew · hace 5 h', amt: '+$290', pos: true },
    { who: 'sofia', txt: 'agregó **Bar en la playa**', sub: 'Tulum Crew · ayer', amt: '$1,800', cat: 'fun' },
    { who: 'carlos', txt: 'saldó su deuda contigo', sub: 'Patagonia Trek · ayer', amt: '$0', settled: true },
  ];
  return (
    <div className="se-page">
      <div className="se-pagehead"><h1 className="se-disp" style={{ margin: 0, fontSize: 32, fontWeight: 600, color: SE.ink }}>Actividad</h1></div>
      <Card style={{ padding: '6px 22px', marginTop: 4 }}>
        {acts.map((a, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 0', borderBottom: i === acts.length - 1 ? 'none' : `1px solid ${SE.line}` }}>
            <Avatar who={a.who} size={42} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: SE.ink2 }} dangerouslySetInnerHTML={{ __html: `<b style="color:${SE.ink};font-weight:800">${PEOPLE[a.who].name}</b> ` + a.txt.replace(/\*\*(.+?)\*\*/g, '<b style="color:' + SE.ink + ';font-weight:800">$1</b>') }} />
              <div style={{ fontSize: 12.5, fontWeight: 700, color: SE.ink3, marginTop: 2 }}>{a.sub}</div>
            </div>
            <span className="se-num" style={{ fontSize: 15, fontWeight: 600, color: a.settled ? SE.ink3 : a.pos ? SE.mintDk : SE.ink }}>{a.amt}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

Object.assign(window, { HomeView, TripView, SaldosView, PerfilView, ActividadView });

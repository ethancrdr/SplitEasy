// web-shell.jsx — SplitEasy web app: data, nav context, layout shell, sidebar, reusable bits
// Reuses window globals from spliteasy-ui.jsx: SE, rr, PEOPLE, Icon, Avatar, AvatarStack, CatTile, Segmented

// ── DATA ─────────────────────────────────────────────────────
const CATS = {
  food:  { icon: 'fork',     tint: '#FFE9E5', color: '#FF7A6B', label: 'Comida' },
  trans: { icon: 'car',      tint: '#E6F8F2', color: '#12A382', label: 'Transporte' },
  stay:  { icon: 'bed',      tint: '#FFF1DC', color: '#F5B73C', label: 'Alojamiento' },
  fun:   { icon: 'cocktail', tint: '#EFEBFF', color: '#9B8CFF', label: 'Entretenimiento' },
  shop:  { icon: 'tag',      tint: '#E2F1FF', color: '#56B6E6', label: 'Compras' },
};

const TRIPS = [
  { id: 'tulum', emoji: '🏝️', tint: '#E6F8F2', name: 'Tulum Crew', sub: 'Quintana Roo · 4 días',
    people: ['you', 'ana', 'carlos', 'sofia', 'mara'], symbol: '$', currency: 'MXN',
    total: 18450, balance: 2340, kind: 'owed', pct: 72 },
  { id: 'paris', emoji: '🗼', tint: '#EFEBFF', name: 'París en otoño', sub: 'Francia · 6 días',
    people: ['you', 'sofia', 'diego'], symbol: '€', currency: 'EUR',
    total: 1240, balance: -85, kind: 'owe', pct: 40 },
  { id: 'pata', emoji: '⛰️', tint: '#FFF1DC', name: 'Patagonia Trek', sub: 'Argentina · 9 días',
    people: ['you', 'ana', 'carlos', 'diego', 'mara', 'sofia'], symbol: '$', currency: 'MXN',
    total: 9800, balance: 0, kind: 'settled', pct: 100 },
];

const EXPENSES = {
  tulum: [
    { id: 'e1', cat: 'food',  title: 'Cena en Hartwood', payer: 'ana',    amount: 3200, when: 'Hoy · 21:30',  split: 'Partes iguales', your: -640 },
    { id: 'e2', cat: 'trans', title: 'Taxi al cenote',    payer: 'you',    amount: 480,  when: 'Hoy · 9:20',   split: 'Partes iguales', your: 384 },
    { id: 'e3', cat: 'stay',  title: 'Airbnb · 2 noches',  payer: 'carlos', amount: 6400, when: 'Ayer',         split: 'Partes iguales', your: -1280 },
    { id: 'e4', cat: 'fun',   title: 'Bar en la playa',    payer: 'sofia',  amount: 1800, when: 'Ayer',         split: 'Partes iguales', your: -360 },
    { id: 'e5', cat: 'shop',  title: 'Súper y desayunos',  payer: 'mara',   amount: 1450, when: 'hace 2 días',  split: 'Partes iguales', your: -290 },
    { id: 'e6', cat: 'fun',   title: 'Tour de cenotes',    payer: 'you',    amount: 5120, when: 'hace 2 días',  split: 'Partes iguales', your: 4096 },
  ],
  paris: [
    { id: 'p1', cat: 'stay',  title: 'Hotel Le Marais',    payer: 'sofia',  amount: 720, when: 'Ayer', split: 'Partes iguales', your: -240 },
    { id: 'p2', cat: 'food',  title: 'Bistró Saint-Germain', payer: 'diego', amount: 156, when: 'Ayer', split: 'Partes iguales', your: -52 },
  ],
  pata: [],
};

const SETTLEMENTS = {
  tulum: [
    { from: 'mara',  to: 'you',    amount: 2340 },
    { from: 'sofia', to: 'ana',    amount: 1280 },
    { from: 'sofia', to: 'carlos', amount: 940 },
  ],
  paris: [
    { from: 'you',   to: 'sofia',  amount: 85 },
  ],
  pata: [],
};

function fmt(n, symbol = '$') {
  return symbol + Math.abs(n).toLocaleString('en-US');
}
function signed(n, symbol = '$') {
  return (n < 0 ? '−' : '+') + symbol + Math.abs(n).toLocaleString('en-US');
}
function tripById(id) { return TRIPS.find((t) => t.id === id); }

// ── NAV CONTEXT ──────────────────────────────────────────────
const NavContext = React.createContext(null);
const useNav = () => React.useContext(NavContext);

// ── BRAND MARK ───────────────────────────────────────────────
function Logo({ size = 36, text = true }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
      <div style={{ width: size, height: size, borderRadius: rr(12), background: SE.mint, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(31,201,160,.35)', flexShrink: 0 }}>
        <Icon name="swap" size={size * 0.56} color="#fff" sw={2.6} />
      </div>
      {text && <span className="se-disp" style={{ fontSize: 21, fontWeight: 600, color: SE.ink, letterSpacing: '-.3px' }}>SplitEasy</span>}
    </div>
  );
}

// ── SIDEBAR (desktop / tablet) ───────────────────────────────
const NAV_ITEMS = [
  { id: 'home', icon: 'home', label: 'Viajes' },
  { id: 'actividad', icon: 'bell', label: 'Actividad' },
  { id: 'saldos', icon: 'wallet', label: 'Saldos' },
  { id: 'perfil', icon: 'user', label: 'Perfil' },
];

function Sidebar() {
  const { nav, go } = useNav();
  const active = nav.view === 'trip' ? 'home' : nav.view;
  return (
    <aside className="se-sidebar">
      <div style={{ padding: '4px 8px 0' }}><Logo /></div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 30 }}>
        {NAV_ITEMS.map((it) => {
          const on = it.id === active;
          return (
            <button key={it.id} className="se-navbtn" onClick={() => go({ view: it.id })}
              style={{ background: on ? SE.mintSoft : 'transparent', color: on ? SE.mintDk : SE.ink2 }}>
              <Icon name={it.icon} size={22} color={on ? SE.mintDk : SE.ink3} sw={on ? 2.4 : 2} />
              <span style={{ fontWeight: on ? 800 : 700, fontSize: 15 }}>{it.label}</span>
              {it.id === 'actividad' && <span style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: 8, background: SE.coral }} />}
            </button>
          );
        })}
      </nav>

      <button className="se-newtrip" onClick={() => go({ modal: 'createTrip' })}>
        <Icon name="plus" size={20} color="#fff" sw={2.6} />
        <span style={{ fontWeight: 700, fontSize: 15 }}>Nuevo viaje</span>
      </button>

      <div style={{ flex: 1 }} />

      <button className="se-userchip" onClick={() => go({ view: 'perfil' })}>
        <Avatar who="diego" size={38} />
        <div style={{ textAlign: 'left', minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: SE.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Diego Mora</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: SE.ink3 }}>@diegomora</div>
        </div>
        <Icon name="chevron" size={16} color={SE.ink3} sw={2.2} />
      </button>
    </aside>
  );
}

// ── MOBILE TOP BAR + BOTTOM NAV ──────────────────────────────
function MobileTop() {
  const { nav, go } = useNav();
  const inTrip = nav.view === 'trip';
  return (
    <header className="se-mobiletop">
      {inTrip ? (
        <button className="se-iconbtn" onClick={() => go({ view: 'home' })}><Icon name="back" size={22} color={SE.ink} sw={2.2} /></button>
      ) : (
        <Logo size={32} />
      )}
      <div style={{ flex: 1 }} />
      <button className="se-iconbtn" onClick={() => go({ view: 'actividad' })} style={{ position: 'relative' }}>
        <Icon name="bell" size={21} color={SE.ink} sw={2} />
        <span style={{ position: 'absolute', top: 9, right: 10, width: 7, height: 7, borderRadius: 7, background: SE.coral }} />
      </button>
    </header>
  );
}

function MobileNav() {
  const { nav, go } = useNav();
  const active = nav.view === 'trip' ? 'home' : nav.view;
  return (
    <nav className="se-mobilenav">
      {NAV_ITEMS.map((it) => {
        const on = it.id === active;
        return (
          <button key={it.id} onClick={() => go({ view: it.id })} style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: 0, cursor: 'pointer', flex: 1 }}>
            <Icon name={it.icon} size={23} color={on ? SE.mint : SE.ink3} sw={on ? 2.4 : 2} />
            <span style={{ fontSize: 11, fontWeight: on ? 800 : 600, color: on ? SE.mint : SE.ink3 }}>{it.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ── REUSABLE WEB BITS ────────────────────────────────────────
function Card({ children, style, onClick, hover }) {
  return (
    <div className={hover ? 'se-card se-card-hover' : 'se-card'} onClick={onClick}
      style={{ background: '#fff', borderRadius: rr(20), boxShadow: '0 2px 10px rgba(30,43,40,.05), 0 1px 3px rgba(30,43,40,.04)', cursor: onClick ? 'pointer' : 'default', ...style }}>
      {children}
    </div>
  );
}

function BalanceTag({ kind, amount, symbol, big }) {
  if (kind === 'settled') {
    return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: SE.line, color: SE.ink2, fontWeight: 800, fontSize: big ? 14 : 12.5, padding: big ? '7px 13px' : '5px 10px', borderRadius: rr(10) }}><Icon name="check" size={14} color={SE.ink2} sw={2.6} /> Al día</span>;
  }
  const owe = kind === 'owe';
  return (
    <div style={{ textAlign: 'right' }}>
      <div style={{ fontSize: 11, fontWeight: 800, color: owe ? SE.coral : SE.mintDk, textTransform: 'uppercase', letterSpacing: '.4px' }}>{owe ? 'Debes' : 'Te deben'}</div>
      <div className="se-num" style={{ fontSize: big ? 24 : 19, fontWeight: 600, color: owe ? SE.coral : SE.mintDk }}>{fmt(amount, symbol)}</div>
    </div>
  );
}

function SectionTitle({ children, action, onAction }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
      <h2 className="se-disp" style={{ margin: 0, fontSize: 20, fontWeight: 600, color: SE.ink }}>{children}</h2>
      {action && <button onClick={onAction} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 800, color: SE.mintDk, fontFamily: 'Nunito' }}>{action}</button>}
    </div>
  );
}

Object.assign(window, {
  CATS, TRIPS, EXPENSES, SETTLEMENTS, fmt, signed, tripById,
  NavContext, useNav, Logo, Sidebar, MobileTop, MobileNav, NAV_ITEMS,
  Card, BalanceTag, SectionTitle,
});

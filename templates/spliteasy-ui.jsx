// spliteasy-ui.jsx — shared primitives: palette, icons, avatars, nav, FAB
// Exports to window for use across screen files.

// ── Inject fonts + base tweaks once ──────────────────────────
(function injectSplitCss() {
  if (document.getElementById('split-css')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(link);
  const s = document.createElement('style');
  s.id = 'split-css';
  s.textContent = `
    :root { --se-mint:#1FC9A0; --se-mint-dk:#12A382; --se-mint-soft:#E6F8F2; --se-mint-tint:#D2F1E8; --se-rk:1; }
    .se-root, .se-root * { font-family: 'Nunito', system-ui, sans-serif; -webkit-font-smoothing: antialiased; box-sizing: border-box; }
    .se-disp { font-family: 'Fredoka', system-ui, sans-serif; }
    .se-num { font-family: 'Fredoka', system-ui, sans-serif; font-variant-numeric: tabular-nums; }
    @keyframes se-pop { 0%{transform:scale(.85);opacity:0} 60%{transform:scale(1.04)} 100%{transform:scale(1);opacity:1} }
  `;
  document.head.appendChild(s);
})();

// ── Palette ──────────────────────────────────────────────────
// radius helper — scales container corners by the --se-rk tweak
function rr(n) { return `calc(var(--se-rk) * ${n}px)`; }

const SE = {
  mint:    'var(--se-mint)',
  mintDk:  'var(--se-mint-dk)',
  mintSoft:'var(--se-mint-soft)',
  mintTint:'var(--se-mint-tint)',
  ink:     '#1E2B28',   // dark gray-green
  ink2:    '#4B5B57',
  ink3:    '#8A9994',
  line:    '#EAEFED',
  bg:      '#F6F8F7',
  white:   '#FFFFFF',
  coral:   '#FF7A6B',   // owe / negative
  coralSoft:'#FFE9E5',
  amber:   '#F5B73C',
};

// person color tokens (soft, playful, still on-palette-ish)
const PEOPLE = {
  you:    { name: 'Tú',     short: 'Tú', color: '#1FC9A0' },
  ana:    { name: 'Ana',    short: 'A',  color: '#FF8C7A' },
  carlos: { name: 'Carlos', short: 'C',  color: '#F5B73C' },
  sofia:  { name: 'Sofía',  short: 'S',  color: '#9B8CFF' },
  diego:  { name: 'Diego',  short: 'D',  color: '#56B6E6' },
  mara:   { name: 'Mara',   short: 'M',  color: '#F47FB0' },
};

// ── Icons (minimal stroke) ───────────────────────────────────
function Icon({ name, size = 24, color = 'currentColor', sw = 2, fill = 'none', style }) {
  const p = { fill, stroke: color, strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const paths = {
    plus:    <path d="M12 5v14M5 12h14" {...p} />,
    check:   <path d="M5 12.5l4.5 4.5L19 7" {...p} />,
    chevron: <path d="M9 6l6 6-6 6" {...p} />,
    chevronD:<path d="M6 9l6 6 6-6" {...p} />,
    back:    <path d="M15 6l-6 6 6 6" {...p} />,
    close:   <path d="M6 6l12 12M18 6L6 18" {...p} />,
    home:    <><path d="M4 11l8-6 8 6" {...p} /><path d="M6 10v9h12v-9" {...p} /></>,
    list:    <><path d="M8 7h12M8 12h12M8 17h12" {...p} /><circle cx="4" cy="7" r="1" fill={color} stroke="none" /><circle cx="4" cy="12" r="1" fill={color} stroke="none" /><circle cx="4" cy="17" r="1" fill={color} stroke="none" /></>,
    wallet:  <><path d="M3 8a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" {...p} /><path d="M16 12h4v-2h-4a1 1 0 000 2z" {...p} /></>,
    user:    <><circle cx="12" cy="8" r="3.5" {...p} /><path d="M5 20c1-3.5 4-5 7-5s6 1.5 7 5" {...p} /></>,
    users:   <><circle cx="9" cy="8" r="3" {...p} /><path d="M3 19c.8-3 3-4.5 6-4.5S14 16 14.8 19" {...p} /><path d="M16 5.5a3 3 0 010 5.6M17 14.6c2.2.6 3.6 2 4 4.4" {...p} /></>,
    bell:    <><path d="M6 9a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6z" {...p} /><path d="M10 20a2 2 0 004 0" {...p} /></>,
    receipt: <><path d="M6 3h12v18l-2-1.3-2 1.3-2-1.3L10 21l-2-1.3L6 21z" {...p} /><path d="M9 8h6M9 12h6" {...p} /></>,
    fork:    <><path d="M7 3v7a2 2 0 002 2v9M7 3v4M9 3v4" {...p} /><path d="M16 3c-1.5 0-2.5 1.5-2.5 4S15 11 16 11s2.5-1 2.5-4S17.5 3 16 3zM16 11v10" {...p} /></>,
    car:     <><path d="M5 16l1.4-5A2 2 0 018.3 9.5h7.4a2 2 0 011.9 1.5L19 16" {...p} /><path d="M4 16h16v3h-2v-1H6v1H4z" {...p} /><circle cx="7.5" cy="16.5" r="1" fill={color} stroke="none" /><circle cx="16.5" cy="16.5" r="1" fill={color} stroke="none" /></>,
    bed:     <><path d="M4 17v-5a2 2 0 012-2h12a2 2 0 012 2v5M4 13h16M4 17v2M20 17v2" {...p} /></>,
    cocktail:<><path d="M5 6h14l-7 7-7-7zM12 13v5M8 18h8" {...p} /></>,
    globe:   <><circle cx="12" cy="12" r="8" {...p} /><path d="M4 12h16M12 4c2.5 2.2 2.5 13.8 0 16M12 4c-2.5 2.2-2.5 13.8 0 16" {...p} /></>,
    sun:     <><circle cx="12" cy="12" r="4" {...p} /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4" {...p} /></>,
    swap:    <><path d="M7 8h11l-3-3M17 16H6l3 3" {...p} /></>,
    camera:  <><path d="M4 8a2 2 0 012-2h2l1.2-2h5.6L16 6h2a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2z" {...p} /><circle cx="12" cy="12.5" r="3.2" {...p} /></>,
    sparkle: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill={color} stroke="none" />,
    arrowR:  <path d="M5 12h14M13 6l6 6-6 6" {...p} />,
    equal:   <path d="M5 9h14M5 15h14" {...p} />,
    percent: <><path d="M6 18L18 6" {...p} /><circle cx="7.5" cy="7.5" r="2" {...p} /><circle cx="16.5" cy="16.5" r="2" {...p} /></>,
    coins:   <><ellipse cx="9" cy="7" rx="5" ry="2.4" {...p} /><path d="M4 7v4c0 1.3 2.2 2.4 5 2.4s5-1.1 5-2.4V7" {...p} /><path d="M10 16.6c0 1.3 2.2 2.4 5 2.4s5-1.1 5-2.4v-4" {...p} /><ellipse cx="15" cy="12.6" rx="5" ry="2.4" {...p} /></>,
    tag:     <><path d="M4 4h7l9 9-7 7-9-9z" {...p} /><circle cx="8.5" cy="8.5" r="1.4" {...p} /></>,
    swatch:  <><circle cx="12" cy="12" r="8" {...p} /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={style}>{paths[name] || null}</svg>
  );
}

// ── Avatar (initials circle) ─────────────────────────────────
function Avatar({ who, size = 36, ring }) {
  const p = PEOPLE[who] || { short: '?', color: SE.ink3 };
  return (
    <div className="se-disp" style={{
      width: size, height: size, borderRadius: size, background: p.color,
      color: '#fff', fontWeight: 600, fontSize: size * 0.4,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      boxShadow: ring ? `0 0 0 ${ring}px #fff` : 'none', letterSpacing: '.2px',
    }}>{p.short}</div>
  );
}

function AvatarStack({ people, size = 28, max = 4 }) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {shown.map((w, i) => (
        <div key={w} style={{ marginLeft: i === 0 ? 0 : -size * 0.32 }}><Avatar who={w} size={size} ring={2} /></div>
      ))}
      {extra > 0 && (
        <div className="se-disp" style={{
          marginLeft: -size * 0.32, width: size, height: size, borderRadius: size,
          background: SE.line, color: SE.ink2, fontWeight: 600, fontSize: size * 0.36,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 0 2px #fff',
        }}>+{extra}</div>
      )}
    </div>
  );
}

// ── App screen wrapper (handles status-bar top inset) ────────
function AppScreen({ children, bg = SE.bg, pad = true }) {
  return (
    <div className="se-root" style={{
      width: '100%', height: '100%', background: bg, position: 'relative',
      overflow: 'hidden', color: SE.ink,
      paddingTop: 54,
    }}>
      {children}
    </div>
  );
}

// ── Category tile ────────────────────────────────────────────
function CatTile({ icon, tint = SE.mintSoft, color = SE.mintDk, size = 44, r = 14 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: rr(r), background: tint,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <Icon name={icon} size={size * 0.5} color={color} sw={2.1} />
    </div>
  );
}

// ── Bottom tab bar + FAB ─────────────────────────────────────
function BottomNav({ active = 'home', dark = false }) {
  const items = [
    { id: 'home', icon: 'home', label: 'Viajes' },
    { id: 'act', icon: 'bell', label: 'Actividad' },
    { id: 'wallet', icon: 'wallet', label: 'Saldos' },
    { id: 'me', icon: 'user', label: 'Perfil' },
  ];
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 0, height: 86,
      background: dark ? 'rgba(30,43,40,0.92)' : 'rgba(255,255,255,0.92)',
      backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
      borderTop: `1px solid ${dark ? 'rgba(255,255,255,.08)' : SE.line}`,
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-around',
      paddingTop: 12, zIndex: 5,
    }}>
      {items.map((it) => {
        const on = it.id === active;
        const col = on ? SE.mint : (dark ? 'rgba(255,255,255,.45)' : SE.ink3);
        return (
          <div key={it.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 64 }}>
            <Icon name={it.icon} size={24} color={col} sw={on ? 2.4 : 2} fill={on && it.id === 'home' ? 'none' : 'none'} />
            <span style={{ fontSize: 11, fontWeight: on ? 700 : 600, color: col }}>{it.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function FAB({ bottom = 104, label }) {
  return (
    <div style={{
      position: 'absolute', right: 20, bottom, zIndex: 8,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      {label && (
        <span className="se-disp" style={{
          background: SE.ink, color: '#fff', fontSize: 14, fontWeight: 500,
          padding: '8px 13px', borderRadius: rr(12), boxShadow: '0 6px 18px rgba(30,43,40,.22)',
        }}>{label}</span>
      )}
      <div style={{
        width: 60, height: 60, borderRadius: rr(22), background: SE.mint,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 10px 24px rgba(31,201,160,.45), inset 0 1px 0 rgba(255,255,255,.3)',
      }}>
        <Icon name="plus" size={30} color="#fff" sw={2.6} />
      </div>
    </div>
  );
}

// ── Pill / segmented control ─────────────────────────────────
function Segmented({ options, active, small = false }) {
  return (
    <div style={{
      display: 'flex', background: SE.line, borderRadius: rr(14), padding: 4, gap: 4,
    }}>
      {options.map((o) => {
        const on = o.id === active;
        return (
          <div key={o.id} style={{
            flex: 1, textAlign: 'center', padding: small ? '7px 6px' : '9px 8px',
            borderRadius: rr(11), background: on ? '#fff' : 'transparent',
            boxShadow: on ? '0 2px 6px rgba(30,43,40,.10)' : 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}>
            {o.icon && <Icon name={o.icon} size={16} color={on ? SE.mintDk : SE.ink3} sw={2.2} />}
            <span style={{ fontSize: small ? 13 : 14, fontWeight: on ? 700 : 600, color: on ? SE.ink : SE.ink3 }}>{o.label}</span>
          </div>
        );
      })}
    </div>
  );
}

Object.assign(window, { SE, rr, PEOPLE, Icon, Avatar, AvatarStack, AppScreen, CatTile, BottomNav, FAB, Segmented });

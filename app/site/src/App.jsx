import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { makeDemo, rackStats, freeRuns, STATUS } from './data.js';
import { createRackScene } from './scene.js';
import { Chev, MenuButton, Dialog, Toast, isMobileNow } from './ui.jsx';
import { Overview, TableView, Tickets, Diagram, Network, PortFinder, Checks, Maintenance, Emergency } from './views.jsx';
import { SitesPage, LibraryPage, TroubleshootingPage } from './pages.jsx';

const BRAND = ['Route', 'Patches'];

/* ---------------- routing ---------------- */
function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, '');
  const p = h.split('/').filter(Boolean);
  if (p[0] === 'site') return { page: 'site', siteId: p[1], rackId: p[2], view: p[3] || 'rack' };
  if (p[0] === 'library') return { page: 'library' };
  if (p[0] === 'troubleshooting') return { page: 'troubleshooting' };
  if (p[0] === 'sites') return { page: 'sites' };
  return { page: 'site', siteId: 'demo-example-inn', rackId: 'mdf', view: 'rack' };
}
function useRoute() {
  const [r, setR] = useState(parseHash);
  useEffect(() => {
    const f = () => setR(parseHash());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return r;
}
const nav = (hash) => { window.location.hash = hash; };
const go = (siteId, rackId, view) => nav(`/site/${siteId}/${rackId}${view && view !== 'rack' ? `/${view}` : ''}`);

/* ---------------- persistence (your own sites only; the demo stays in memory) ---------------- */
const load = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };

/* ---------------- small icons ---------------- */
const Svg = ({ children, size = 14, sw = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const IcFull = () => <Svg><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></Svg>;
const IcXray = () => <Svg sw={2}><rect x="3" y="4" width="18" height="16" rx="2" opacity="0.55" /><path d="M7 9h4l2 3h4M7 15h3l2-3" /><circle cx="17" cy="12" r="1.3" fill="currentColor" /></Svg>;
const IcEdit = () => <Svg><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></Svg>;

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg width="26" height="26" viewBox="0 0 64 64">
        <rect width="64" height="64" rx="16" fill="#0B1117" />
        <path d="M14 44 C24 44 22 20 32 20 S42 44 50 44" fill="none" stroke="#4FB4FF" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="14" cy="44" r="5" fill="#3EF07C" />
        <circle cx="32" cy="20" r="5" fill="#FFA526" />
        <circle cx="50" cy="44" r="5" fill="#3EF07C" />
      </svg>
    </span>
  );
}

/* ---------------- top bar ---------------- */
function TopBar({ route, theme, toggleTheme, openShortcuts, openSearch }) {
  const mobile = isMobileNow();
  const cur = route.page === 'library' ? 'library' : route.page === 'troubleshooting' ? 'trouble' : route.page === 'sites' || route.page === 'site' ? 'sites' : '';
  const items = [['sites', 'Sites', '#/sites'], ['library', 'Equipment', '#/library'], ['trouble', 'Troubleshooting', '#/troubleshooting']];
  return (
    <header className="topbar">
      <a className="brand" href="#/sites" aria-label={`${BRAND.join('')}, your sites`}>
        <BrandMark />
        <span className="brand-word">{BRAND[0]}<span className="brand-lens">{BRAND[1]}</span></span>
      </a>
      <nav className="topnav" aria-label="Main">
        {items.map(([k, label, href], i) => (
          <a key={k} href={href} className={`nav-link nav-inline ${i === 2 ? 'nav-hide-md' : ''} ${cur === k ? 'active' : ''}`}>{label}</a>
        ))}
        <MenuButton
          focusFirst={() => isMobileNow()}
          button={({ ref, onClick, open }) => (
            <button ref={ref} type="button" className={`nav-link nav-drop-btn nav-more-btn more-only ${cur === 'trouble' ? 'active' : ''}`} aria-haspopup="true" aria-expanded={open} onClick={onClick}>More<Chev /></button>
          )}
        >
          {(close) => <a className="menu-item" role="menuitem" href="#/troubleshooting" onClick={close}>Troubleshooting</a>}
        </MenuButton>
        <MenuButton
          align="screen-right" offset={6} focusFirst headerMenu menuClass="main-menu"
          button={({ ref, onClick, open }) => (
            <button ref={ref} type="button" className={`nav-link nav-drop-btn nav-more-btn menu-only ${cur ? 'active' : ''}`} aria-haspopup="true" aria-expanded={open} onClick={onClick}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>Menu
            </button>
          )}
        >
          {(close) => items.map(([k, label, href]) => (
            <a key={k} className={`menu-item ${cur === k ? 'on' : ''}`} role="menuitem" href={href} onClick={close}>{label}</a>
          ))}
        </MenuButton>
      </nav>
      <span className="spacer" />
      <button className="search-trigger" title="Search every site (/ or Ctrl+K)" aria-label="Search" onClick={openSearch}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <span className="search-trigger-text">Search</span><kbd>/</kbd>
      </button>
      <div className="nav-drop account">
        <MenuButton
          align="right" offset={6} focusFirst={() => isMobileNow()} headerMenu menuClass="account-menu"
          button={({ ref, onClick, open }) => (
            <button ref={ref} type="button" className="account-btn" aria-haspopup="true" aria-expanded={open} aria-label="Account and display" title="Everything is saved on this device" onClick={onClick}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4" /></svg>
            </button>
          )}
        >
          {(close) => (
            <>
              <div className="menu-note">Everything is saved on this device</div>
              <button className="menu-item" role="menuitem" onClick={() => { close(); openShortcuts(); }}>Keyboard shortcuts<span className="menu-kbd">?</span></button>
              <button className="menu-item" role="menuitem" onClick={() => { close(); toggleTheme(); }}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
            </>
          )}
        </MenuButton>
      </div>
    </header>
  );
}

/* ---------------- site sidebar ---------------- */
function Sidebar({ site, rack, open, close, onSelectRack, actions }) {
  const groups = useMemo(() => {
    const m = new Map();
    site.racks.forEach((r) => { if (!m.has(r.location)) m.set(r.location, []); m.get(r.location).push(r); });
    return [...m.entries()];
  }, [site]);
  const ungrouped = site.unracked.reduce((m, u) => { (m[u.group] ||= []).push(u); return m; }, {});
  const pick = (r) => { onSelectRack(r); close(); };
  const mobile = isMobileNow();
  return (
    <>
      {open && <div className="side-scrim" onClick={close} />}
      <aside className={`sidebar site-side ${open ? 'open' : ''}`} {...(open ? { role: 'dialog', 'aria-label': 'Racks' } : {})}>
        <div className="side-head">
          <h2>{site.name}</h2>
          {site.code && <div className="side-code">{site.code}</div>}
          <div className="side-note">Saved on this device</div>
          <div className="side-menus">
            <MenuButton
              focusFirst
              button={({ ref, onClick, open: o }) => (
                <button ref={ref} type="button" className="btn sm site-menu-btn drop-btn" aria-haspopup="menu" aria-expanded={o} onClick={onClick}>Print and share<Chev /></button>
              )}
            >
              {(c) => (
                <div style={{ width: 188 }}>
                  <div className="menu-label">Racks and labels</div>
                  <button className="menu-item" role="menuitem" onClick={() => { c(); actions.print(); }}>Print racks</button>
                  <button className="menu-item" role="menuitem" onClick={() => { c(); actions.labels('qr'); }}>QR labels</button>
                  <button className="menu-item" role="menuitem" onClick={() => { c(); actions.labels('text'); }}>Text labels</button>
                  <div className="menu-sep" />
                  <div className="menu-label">Documents</div>
                  <button className="menu-item" role="menuitem" onClick={() => { c(); actions.asBuilt(); }}>As-Built summary</button>
                  <button className="menu-item" role="menuitem" onClick={() => { c(); actions.reports(); }}>Reports</button>
                </div>
              )}
            </MenuButton>
            <MenuButton
              focusFirst
              button={({ ref, onClick, open: o }) => (
                <button ref={ref} type="button" className="btn sm site-menu-btn drop-btn" aria-haspopup="menu" aria-expanded={o} onClick={onClick}>Manage<Chev /></button>
              )}
            >
              {(c) => (
                <div style={{ width: 190 }}>
                  <button className="menu-item" role="menuitem" onClick={() => { c(); actions.editSite(); }}>Edit site details</button>
                  <button className="menu-item" role="menuitem" onClick={() => { c(); actions.importCsv(); }}>Import from a spreadsheet</button>
                </div>
              )}
            </MenuButton>
          </div>
        </div>
        <div className="side-body">
          <div className="side-title">Racks</div>
          {groups.map(([loc, racks]) => (
            <div key={loc}>
              <div className="group-label">{loc}</div>
              {racks.map((r) => (
                <button key={r.id} className={`list-item ${r.id === rack?.id ? 'active' : ''}`} onClick={() => pick(r)}>
                  <span className="rack-icon" aria-hidden="true" />
                  <span className="grow"><div className="title">{r.name}</div><div className="meta">{r.size}U · {r.devices.length} devices</div></span>
                </button>
              ))}
            </div>
          ))}
          <div className="side-title again" style={{ paddingTop: 19 }}><span>Not in a rack</span><span className="count">{site.unracked.length}</span></div>
          {Object.entries(ungrouped).map(([g, list]) => (
            <div key={g}>
              <div className="group-label" style={{ paddingTop: 11 }}>{g}</div>
              {list.map((u) => (
                <button key={u.id} className="list-item end-item" onClick={close}>
                  <span className="grow"><div className="title">{u.name}</div><div className="meta">{u.model || 'No model yet'}</div></span>
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="side-foot">
          {mobile ? (
            <button className="btn ghost sm" onClick={close}>Close</button>
          ) : (
            <button className="btn ghost sm" onClick={() => actions.hidePanel()}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" /></svg>Hide panel</button>
          )}
        </div>
      </aside>
    </>
  );
}

/* ---------------- 3D rack stage + inspector ---------------- */
function RackStage({ site, rack, edit, setEdit, updateRack, notify, mobile, toast }) {
  const host = useRef(null);
  const stageEl = useRef(null);
  const scene = useRef(null);
  const [xray, setXray] = useState(false);
  const [selected, setSelected] = useState(null);
  const [tip, setTip] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [adding, setAdding] = useState(false);
  const sig = JSON.stringify([rack.id, rack.devices.map((d) => [d.id, d.u, d.h]), rack.cables.length]);

  useEffect(() => {
    const s = createRackScene(host.current, rack, {
      onHover: (h, ev) => {
        if (!h) { setTip(null); return; }
        const r = host.current.getBoundingClientRect();
        const link = h.port && rack.cables.find(([a, pa, b, pb]) => (a === h.device.id && pa === h.port) || (b === h.device.id && pb === h.port));
        let other = null;
        if (link) {
          const [a, pa, b, pb] = link;
          const od = rack.devices.find((d) => d.id === (a === h.device.id ? b : a));
          other = `${od?.name} · port ${a === h.device.id ? pb : pa}`;
        }
        setTip({
          x: Math.min(ev.clientX - r.left + 14, r.width - 250), y: Math.min(ev.clientY - r.top + 14, r.height - 70),
          title: h.device.name, line: h.port ? (link ? `Port ${h.port} → ${other}` : `Port ${h.port}: nothing plugged in`) : `${h.device.model || 'No model'} · ${h.device.connected} of ${h.device.ports} ports connected`,
        });
      },
      onSelect: (id) => setSelected(id),
    });
    scene.current = s;
    return () => { s.dispose(); scene.current = null; };
  }, [sig]);

  useEffect(() => { scene.current?.setXray(xray); }, [xray, sig]);
  useEffect(() => { scene.current?.select(selected); scene.current?.highlightLinks(selected); }, [selected, sig]);

  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else stageEl.current?.requestFullscreen?.();
  }, []);

  useEffect(() => {
    const k = (e) => {
      if (e.target.closest?.('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'f' || e.key === 'F') toggleFull();
      else if (e.key === 'x' || e.key === 'X') setXray((v) => !v);
      else if (e.key === 'e' || e.key === 'E') setEdit((v) => !v);
      else if (e.key === 'a' || e.key === 'A') scene.current?.setView('angle');
      else if (e.key === 'Escape') setSelected(null);
    };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [toggleFull, setEdit]);

  const stats = rackStats(rack);
  const runs = freeRuns(rack);
  const kindLong = rack.kind === 'Floor rack' ? 'Floor rack / cabinet' : rack.kind;
  const devices = [...rack.devices].sort((a, b) => b.u - a.u || a.name.localeCompare(b.name));
  const patchDevice = (id, patch) => updateRack({ ...rack, devices: rack.devices.map((d) => (d.id === id ? { ...d, ...patch } : d)) });
  const removeDevice = (id) => {
    updateRack({ ...rack, devices: rack.devices.filter((d) => d.id !== id), cables: rack.cables.filter(([a, , b]) => a !== id && b !== id) });
    setSelected(null);
  };

  const inspector = (
    <aside className="inspector">
      <div className="panel-head"><h2>{rack.name}</h2><div className="sub">{rack.location} · {rack.size}U · {rack.kind}</div></div>
      <div className="panel-scroll">
        <div className="section">
          <div className="section-title">Space</div>
          <div className="meter"><div style={{ width: `${(stats.usedU / rack.size) * 100}%` }} /></div>
          <div className="small muted" style={{ marginTop: 6 }}>{stats.usedU} of {rack.size}U used · {stats.connected} of {stats.ports} ports connected</div>
          <div className="free-runs">
            {runs.map(([a, b]) => <span key={a} className="free-run">{a === b ? `U${a}` : `U${a}–U${b}`} <b>{b - a + 1}U</b></span>)}
          </div>
        </div>
        <div className="section">
          <div className="section-title">Equipment</div>
          <div className="list">
            {devices.map((d) => (
              <React.Fragment key={d.id}>
                <button className={`list-item ${selected === d.id ? 'active' : ''}`} onClick={() => setSelected(selected === d.id ? null : d.id)}>
                  <span className="mono faint" style={{ width: 38, fontSize: 12 }}>U{d.u}</span>
                  <span className="grow"><div className="title">{d.name}</div><div className="meta">{d.model}</div></span>
                  <span className={`status-dot ${d.status}`}>{STATUS[d.status]}</span>
                </button>
                {selected === d.id && (
                  <div className="detail">
                    <div className="row"><span>{d.h}U · {d.connected} of {d.ports} ports connected</span></div>
                    <div className="row">
                      <label>Status&nbsp;
                        <select className="field" value={d.status} disabled={!edit} onChange={(e) => patchDevice(d.id, { status: e.target.value })}>
                          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      </label>
                      {edit && <button className="btn sm danger" onClick={() => removeDevice(d.id)}>Remove</button>}
                    </div>
                    {!edit && <span className="faint">Switch on Edit to change this device.</span>}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      <div className="panel-actions">
        <button className="btn" title="Rack elevation, equipment list and port map, ready to print or save as PDF" onClick={() => window.print()}>Print</button>
        <span className="grow" />
        {edit && <button className="btn" onClick={() => setAdding(true)}>Add equipment</button>}
      </div>
    </aside>
  );

  return (
    <div className={`stage ${mobile ? 'mobile' : ''}`} ref={stageEl}>
      <div className="viewport">
        <div className="scene-wrap" ref={host} />
        <div className="overlay tl">
          <div className="glass rack-title"><h1>{rack.name}</h1><div className="sub">{rack.location} · {rack.size}U · {kindLong}</div></div>
          <div className="glass toolbar">
            <button className="btn sm" data-mobile title="Rack details" aria-expanded={sheet} onClick={() => setSheet(true)}>Details</button>
            <button className="btn sm" title="3/4 view" onClick={() => scene.current?.setView('angle')}>Angle</button>
            <button className="btn sm" title="Straight-on view for port work" onClick={() => scene.current?.setView('front')}>Front</button>
            <button className="btn sm" title="Full screen (F)" onClick={toggleFull}><IcFull /><span className="lbl-fs">Full screen</span></button>
            <button className={`btn sm ${xray ? 'on' : ''}`} title="Network X-ray: see-through equipment with the network flow (X)" onClick={() => setXray((v) => !v)}><IcXray />X-ray</button>
            <span className="sep" />
            <button className={`btn sm ${edit ? 'on' : ''}`} aria-pressed={edit} title="Edit mode: change the rack, its equipment, ports and cables" onClick={() => setEdit((v) => !v)}><IcEdit />Edit</button>
          </div>
        </div>
        {edit && <div className="edit-banner">Edit mode: pick a device to change it</div>}
        {tip && <div className="tip" style={{ left: tip.x, top: tip.y }}><b>{tip.title}</b><span>{tip.line}</span></div>}
        <div className="overlay bl">
          <div className="glass legend">
            <span><span className="led on" /> In use</span>
            <span><span className="led poe" /> PoE powering</span>
            <span className="faint legend-hint" title="Right-drag to pan · F full screen · X x-ray · ? all shortcuts">Drag to turn, scroll to zoom. Press ? for shortcuts</span>
          </div>
        </div>
      </div>
      <div className={`drawer sheet ${sheet ? '' : 'hidden'}`}>
        <div className="drawer-bar"><span>Details</span><button className="btn ghost icon sm" aria-label="Close details" onClick={() => setSheet(false)}>✕</button></div>
        {inspector}
      </div>
      {adding && <AddEquipment rack={rack} onClose={() => setAdding(false)} onAdd={(d) => { updateRack({ ...rack, devices: [...rack.devices, d] }); setAdding(false); notify(`${d.name} added`); }} />}
    </div>
  );
}

function AddEquipment({ rack, onClose, onAdd }) {
  const [f, setF] = useState({ name: '', model: '', u: 1, h: 1, ports: 8, kind: 'mini' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const u = Number(f.u); const h = Number(f.h);
    if (!f.name.trim()) return setErr('Give it a name.');
    if (u < 1 || h < 1 || u + h - 1 > rack.size) return setErr(`It has to fit inside U1–U${rack.size}.`);
    const taken = new Set(); rack.devices.filter((d) => !d.shelf).forEach((d) => { for (let i = 0; i < d.h; i++) taken.add(d.u + i); });
    for (let i = 0; i < h; i++) if (taken.has(u + i)) return setErr('Those units are already taken.');
    return onAdd({ id: `d${Date.now()}`, name: f.name.trim(), model: f.model.trim(), u, h, kind: f.kind, ports: Number(f.ports) || 0, connected: 0, status: 'to-confirm' });
  };
  return (
    <Dialog title="Add equipment" onClose={onClose}>
      <form style={{ display: 'grid', gap: 10 }} onSubmit={submit}>
        <input className="field" placeholder="Name" value={f.name} onChange={set('name')} aria-label="Name" autoFocus />
        <input className="field" placeholder="Model" value={f.model} onChange={set('model')} aria-label="Model" />
        <div style={{ display: 'flex', gap: 8 }}>
          <label className="small muted">Bottom unit<input className="field" style={{ width: '100%' }} type="number" min="1" value={f.u} onChange={set('u')} /></label>
          <label className="small muted">Height (U)<input className="field" style={{ width: '100%' }} type="number" min="1" value={f.h} onChange={set('h')} /></label>
          <label className="small muted">Ports<input className="field" style={{ width: '100%' }} type="number" min="0" value={f.ports} onChange={set('ports')} /></label>
        </div>
        <select className="field" value={f.kind} onChange={set('kind')} aria-label="Look">
          <option value="mini">Small box</option><option value="switch24">Switch</option><option value="patch">Patch panel</option><option value="dark">Black rack unit</option><option value="appliance">Light appliance</option>
        </select>
        {err && <div style={{ color: 'var(--bad)', fontSize: 12.5 }}>{err}</div>}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}><button type="button" className="btn" onClick={onClose}>Cancel</button><button className="btn primary" type="submit">Add</button></div>
      </form>
    </Dialog>
  );
}

/* ---------------- tabs ---------------- */
function ViewTabs({ site, rack, view, setView, openRacks, issueCount }) {
  const group = (label, items, count) => {
    const active = items.some(([k]) => k === view);
    return (
      <MenuButton
        offset={4} focusFirst
        button={({ ref, onClick, open }) => (
          <button ref={ref} type="button" className={`view-tab view-tab-group drop-btn ${active ? 'on' : ''}`} aria-haspopup="menu" aria-expanded={open} aria-label={count ? `${label}, ${count} found by Checks` : label} onClick={onClick}>
            {label}{count ? <span className="tab-count" title={`${count} found by Checks`}>{count}</span> : null}<Chev />
          </button>
        )}
      >
        {(c) => <div style={{ width: 188 }}>{items.map(([k, l]) => <button key={k} className={`menu-item ${view === k ? 'on' : ''}`} role="menuitem" onClick={() => { c(); setView(k); }}>{l}</button>)}</div>}
      </MenuButton>
    );
  };
  const tab = (k, l) => <button key={k} type="button" className={`view-tab ${view === k ? 'on' : ''}`} aria-current={view === k ? 'page' : undefined} onClick={() => setView(k)}>{l}</button>;
  return (
    <div className="site-tabs-row">
      <button className="btn ghost sm view-racks" aria-label="Show racks" aria-expanded="false" onClick={openRacks}><span className="rack-icon" style={{ width: 14, height: 16 }} /> Racks</button>
      <nav className="view-tabs more-right" aria-label="Site views">
        {tab('overview', 'Overview')}{tab('rack', '3D rack')}{tab('table', 'Table')}{tab('tickets', 'Tickets')}
        {group('Connections', [['diagram', 'Diagram'], ['network', 'Network'], ['ports', 'Port finder']])}
        {group('Upkeep', [['checks', 'Checks'], ['maintenance', 'Maintenance']], issueCount)}
        {tab('emergency', 'Emergency')}
      </nav>
    </div>
  );
}

/* ---------------- app ---------------- */
export default function App() {
  const route = useRoute();
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const [sites, setSites] = useState(() => { const saved = load('pt-sites-v2', null); return saved && saved.length ? saved : [makeDemo()]; });
  const [models, setModels] = useState(() => load('pt-models', []));
  const [notes, setNotes] = useState(() => load('pt-emergency', ''));
  const [dialog, setDialog] = useState(null);
  const [racksOpen, setRacksOpen] = useState(false);
  const [panelHidden, setPanelHidden] = useState(() => load('pt-panel-hidden', false));
  const [edit, setEdit] = useState(false);
  const [toast, setToast] = useState('');
  const fileRef = useRef(null);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { try { localStorage.setItem('pt-panel-hidden', JSON.stringify(panelHidden)); } catch { /* ignore */ } }, [panelHidden]);
  useEffect(() => { try { localStorage.setItem('pt-sites-v2', JSON.stringify(sites)); } catch { /* storage full or blocked */ } }, [sites]);
  useEffect(() => { try { localStorage.setItem('pt-models', JSON.stringify(models)); localStorage.setItem('pt-emergency', JSON.stringify(notes)); } catch { /* ignore */ } }, [models, notes]);
  const notify = useCallback((t) => { setToast(t); setTimeout(() => setToast(''), 2400); }, []);
  const toggleTheme = () => { const n = theme === 'dark' ? 'light' : 'dark'; setTheme(n); try { localStorage.setItem('pt-theme', n); } catch { /* ignore */ } };

  useEffect(() => {
    const k = (e) => {
      const inField = e.target.closest?.('input, textarea, select');
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); setDialog({ t: 'search' }); }
      else if (!inField && !e.ctrlKey && !e.metaKey && e.key === '/') { e.preventDefault(); setDialog({ t: 'search' }); }
      else if (!inField && e.key === '?') setDialog({ t: 'keys' });
    };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, []);

  const site = route.page === 'site' ? sites.find((s) => s.id === route.siteId) || sites[0] : null;
  const rack = site ? site.racks.find((r) => r.id === route.rackId) || site.racks[0] : null;
  const view = route.view || 'rack';

  const updateSite = (id, fn) => setSites((ss) => ss.map((s) => (s.id === id ? fn(s) : s)));
  const updateRack = (r) => updateSite(site.id, (s) => ({ ...s, racks: s.racks.map((x) => (x.id === r.id ? r : x)) }));
  const allModels = useMemo(() => {
    const m = new Map();
    sites.flatMap((s) => s.racks.flatMap((r) => r.devices)).forEach((d) => { if (d.model && !m.has(d.model)) m.set(d.model, { name: d.model, h: d.h, ports: d.ports }); });
    models.forEach((x) => m.set(x.name, x));
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [sites, models]);

  const createSite = (name, code) => {
    const id = `site-${Date.now()}`;
    setSites((ss) => [...ss, { id, name, code, demo: false, unracked: [], tickets: [], racks: [{ id: 'main', name: 'First rack', location: 'Main', size: 12, kind: 'Wall cabinet', devices: [], cables: [] }] }]);
    nav(`/site/${id}/main`);
  };

  useEffect(() => { document.title = rack ? `${rack.name} · ${BRAND.join('')}` : BRAND.join(''); }, [rack?.name]);

  const issueCount = site ? site.racks.flatMap((r) => r.devices).filter((d) => d.status === 'flagged').length : 0;

  const actions = site && {
    print: () => window.print(),
    labels: (t) => setDialog({ t: 'labels', kind: t }),
    asBuilt: () => setDialog({ t: 'asbuilt' }),
    reports: () => setDialog({ t: 'reports' }),
    editSite: () => setDialog({ t: 'edit' }),
    importCsv: () => fileRef.current?.click(),
    hidePanel: () => setPanelHidden((v) => !v),
  };

  const importFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !rack) return;
    const text = await file.text();
    const [head, ...lines] = text.split(/\r?\n/).filter((l) => l.trim());
    const cols = head.split(',').map((c) => c.trim().toLowerCase());
    const idx = (n) => cols.indexOf(n);
    if (idx('name') < 0) { notify('The first row needs a "name" column.'); return; }
    const added = lines.map((l, i) => {
      const c = l.split(',').map((x) => x.trim());
      const g = (n, d = '') => (idx(n) >= 0 ? c[idx(n)] || d : d);
      return { id: `imp${Date.now()}${i}`, name: g('name'), model: g('model'), u: Number(g('u', 1)) || 1, h: Number(g('height', 1)) || 1, kind: 'mini', ports: Number(g('ports', 0)) || 0, connected: 0, status: 'to-confirm' };
    }).filter((d) => d.name);
    updateRack({ ...rack, devices: [...rack.devices, ...added] });
    notify(`Imported ${added.length} devices`);
  };

  let body;
  if (route.page === 'sites') {
    body = <SitesPage sites={sites} createSite={createSite} open={(s) => nav(`/site/${s.id}/${s.racks[0]?.id || ''}`)} />;
  } else if (route.page === 'library') {
    body = <LibraryPage models={allModels} addModel={(m) => setModels((x) => [...x.filter((y) => y.name !== m.name), m])} />;
  } else if (route.page === 'troubleshooting') {
    body = <TroubleshootingPage />;
  } else if (site && rack) {
    const setView = (v) => go(site.id, rack.id, v);
    const content = {
      overview: <Overview site={site} go={go} />,
      table: <TableView rack={rack} />,
      tickets: <Tickets site={site} setTickets={(t) => updateSite(site.id, (s) => ({ ...s, tickets: t }))} />,
      diagram: <Diagram rack={rack} />,
      network: <Network rack={rack} />,
      ports: <PortFinder rack={rack} />,
      checks: <Checks site={site} />,
      maintenance: <Maintenance site={site} />,
      emergency: <Emergency site={site} notes={notes} setNotes={setNotes} />,
    }[view];
    body = (
      <div className={`page site-page ${isMobileNow() ? 'is-mobile' : ''}`}>
        <div style={{ display: panelHidden ? 'none' : 'contents' }}>
          <Sidebar site={site} rack={rack} open={racksOpen} close={() => setRacksOpen(false)} onSelectRack={(r) => go(site.id, r.id, view)} actions={actions} />
        </div>
        <div className="site-main">
          <ViewTabs site={site} rack={rack} view={view} setView={setView} openRacks={() => setRacksOpen(true)} issueCount={issueCount} />
          {view === 'rack'
            ? <RackStage key={rack.id} site={site} rack={rack} edit={edit} setEdit={setEdit} updateRack={updateRack} notify={notify} mobile={isMobileNow()} />
            : content}
        </div>
        {panelHidden && <button className="btn sm" style={{ position: 'fixed', left: 10, bottom: 10, zIndex: 20 }} onClick={() => setPanelHidden(false)}>Show panel</button>}
      </div>
    );
  }

  return (
    <div className="app">
      <TopBar route={route} theme={theme} toggleTheme={toggleTheme} openShortcuts={() => setDialog({ t: 'keys' })} openSearch={() => setDialog({ t: 'search' })} />
      {body}
      <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={importFile} />
      {dialog?.t === 'keys' && <ShortcutsDialog onClose={() => setDialog(null)} />}
      {dialog?.t === 'search' && <SearchDialog sites={sites} onClose={() => setDialog(null)} />}
      {dialog?.t === 'edit' && site && <EditSite site={site} onClose={() => setDialog(null)} save={(patch) => { updateSite(site.id, (s) => ({ ...s, ...patch })); setDialog(null); }} />}
      {dialog?.t === 'labels' && site && <Labels site={site} kind={dialog.kind} onClose={() => setDialog(null)} />}
      {dialog?.t === 'asbuilt' && site && <AsBuilt site={site} onClose={() => setDialog(null)} />}
      {dialog?.t === 'reports' && site && <Reports site={site} onClose={() => setDialog(null)} />}
      <Toast text={toast} />
    </div>
  );
}

/* ---------------- dialogs ---------------- */
function ShortcutsDialog({ onClose }) {
  const rows = [['/ or Ctrl+K', 'Search every site'], ['F', 'Full screen'], ['X', 'X-ray'], ['A', 'Angle view'], ['E', 'Edit mode'], ['Esc', 'Clear the selection'], ['?', 'Show this list']];
  return (
    <Dialog title="Keyboard shortcuts" onClose={onClose}>
      {rows.map(([k, v]) => <div key={k} className="kv"><span>{v}</span><span className="menu-kbd">{k}</span></div>)}
      <div className="small muted">In the 3D view: drag to turn, scroll to zoom, right-drag to pan.</div>
    </Dialog>
  );
}

function SearchDialog({ sites, onClose }) {
  const [q, setQ] = useState('');
  const hits = useMemo(() => {
    if (!q.trim()) return [];
    const needle = q.toLowerCase();
    return sites.flatMap((s) => s.racks.flatMap((r) => r.devices.filter((d) => `${d.name} ${d.model}`.toLowerCase().includes(needle)).map((d) => ({ s, r, d })))).slice(0, 12);
  }, [q, sites]);
  return (
    <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog" role="dialog" aria-label="Search">
        <input className="search-input" autoFocus placeholder="Search equipment across every site" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }} />
        {hits.map(({ s, r, d }) => (
          <button key={`${r.id}${d.id}`} className="result" onClick={() => { onClose(); go(s.id, r.id, 'rack'); }}>
            <span>{d.name} <span className="faint small">{d.model}</span></span><span className="faint small">{r.name} · U{d.u}</span>
          </button>
        ))}
        {q && !hits.length && <div className="empty">Nothing found.</div>}
      </div>
    </div>
  );
}

function EditSite({ site, onClose, save }) {
  const [name, setName] = useState(site.name);
  const [code, setCode] = useState(site.code || '');
  return (
    <Dialog title="Edit site details" onClose={onClose}>
      <form style={{ display: 'grid', gap: 10 }} onSubmit={(e) => { e.preventDefault(); if (name.trim()) save({ name: name.trim(), code: code.trim().toUpperCase() }); }}>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} aria-label="Site name" autoFocus />
        <input className="field" value={code} maxLength={5} onChange={(e) => setCode(e.target.value)} aria-label="Site code" />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}><button type="button" className="btn" onClick={onClose}>Cancel</button><button className="btn primary" type="submit">Save</button></div>
      </form>
    </Dialog>
  );
}

function Labels({ site, kind, onClose }) {
  const rows = site.racks.flatMap((r) => r.devices.map((d) => ({ r, d })));
  return (
    <Dialog title={kind === 'qr' ? 'QR labels' : 'Text labels'} onClose={onClose} wide>
      <p className="small muted">{kind === 'qr' ? 'Each label carries the web address that opens the device. Print this page and cut them out.' : 'Plain text labels for each device. Print this page and cut them out.'}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
        {rows.map(({ r, d }) => (
          <div key={`${r.id}${d.id}`} className="card" style={{ padding: 10 }}>
            <b style={{ fontSize: 13 }}>{d.name}</b>
            <div className="mono faint" style={{ fontSize: 11.5 }}>{r.name} · U{d.u}</div>
            {kind === 'qr' && <div className="mono faint" style={{ fontSize: 10.5, wordBreak: 'break-all' }}>#/site/{site.id}/{r.id}</div>}
          </div>
        ))}
      </div>
      <button className="btn" onClick={() => window.print()}>Print</button>
    </Dialog>
  );
}

function AsBuilt({ site, onClose }) {
  return (
    <Dialog title="As-Built summary" onClose={onClose} wide>
      {site.racks.map((r) => {
        const s = rackStats(r);
        return (
          <div key={r.id}>
            <h3 style={{ fontSize: 14 }}>{r.name} <span className="faint small">{r.location} · {r.size}U</span></h3>
            <div className="small muted" style={{ margin: '2px 0 6px' }}>{s.usedU} of {r.size}U used · {s.connected} of {s.ports} ports connected</div>
            <div className="table-wrap"><table className="data"><tbody>{[...r.devices].sort((a, b) => b.u - a.u).map((d) => <tr key={d.id}><td className="mono">U{d.u}</td><td>{d.name}</td><td className="muted">{d.model}</td><td>{STATUS[d.status]}</td></tr>)}</tbody></table></div>
          </div>
        );
      })}
      <button className="btn" onClick={() => window.print()}>Print</button>
    </Dialog>
  );
}

function Reports({ site, onClose }) {
  const all = site.racks.flatMap((r) => r.devices);
  const rows = [
    ['Devices recorded', all.length],
    ['Confirmed', all.filter((d) => d.status === 'confirmed').length],
    ['Waiting to be confirmed', all.filter((d) => d.status === 'to-confirm').length],
    ['Flagged', all.filter((d) => d.status === 'flagged').length],
    ['Open tickets', site.tickets.filter((t) => !t.done).length],
  ];
  return (
    <Dialog title="Reports" onClose={onClose}>
      {rows.map(([k, v]) => <div key={k} className="kv"><span>{k}</span><b>{v}</b></div>)}
    </Dialog>
  );
}

import React, { useMemo, useState } from 'react';
import { rackStats, STATUS } from './data.js';

const byName = (rack) => Object.fromEntries(rack.devices.map((d) => [d.id, d]));

export function Overview({ site, go }) {
  const all = site.racks.flatMap((r) => r.devices);
  const ports = site.racks.reduce((n, r) => n + rackStats(r).ports, 0);
  const conn = site.racks.reduce((n, r) => n + rackStats(r).connected, 0);
  const flagged = all.filter((d) => d.status !== 'confirmed').length;
  return (
    <div className="view-body">
      <h2>Overview</h2>
      <div className="cards">
        <div className="card"><div className="big">{site.racks.length}</div><div className="label">Racks and cabinets</div></div>
        <div className="card"><div className="big">{all.length}</div><div className="label">Devices in racks</div></div>
        <div className="card"><div className="big">{conn}<span className="faint" style={{ fontSize: 14 }}> / {ports}</span></div><div className="label">Ports connected</div></div>
        <div className="card"><div className="big">{flagged}</div><div className="label">Need a second look</div></div>
      </div>
      <h2>Space by rack</h2>
      <div className="rack-rows">
        {site.racks.map((r) => {
          const s = rackStats(r);
          return (
            <div key={r.id} className="card">
              <div className="rack-row-title">
                <button className="btn ghost sm" style={{ padding: 0, color: 'var(--text)', fontWeight: 600 }} onClick={() => go(site.id, r.id, 'rack')}>{r.name}</button>
                <span className="muted small">{s.usedU} of {r.size}U used</span>
              </div>
              <div className="meter"><div style={{ width: `${(s.usedU / r.size) * 100}%` }} /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TableView({ rack }) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState({ key: 'u', dir: -1 });
  const rows = useMemo(() => {
    const f = rack.devices.filter((d) => `${d.name} ${d.model}`.toLowerCase().includes(q.toLowerCase()));
    return [...f].sort((a, b) => {
      const x = a[sort.key]; const y = b[sort.key];
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
    });
  }, [rack, q, sort]);
  const th = (key, label) => (
    <th onClick={() => setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }))}>
      {label}{sort.key === key ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}
    </th>
  );
  return (
    <div className="view-body">
      <h2>{rack.name}: equipment table</h2>
      <div className="toolrow">
        <input className="field" style={{ width: 240, height: 34 }} placeholder="Filter equipment" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter equipment" />
        <span className="muted small">{rows.length} of {rack.devices.length}</span>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr>{th('u', 'Unit')}{th('name', 'Name')}{th('model', 'Model')}{th('h', 'Height')}{th('ports', 'Ports')}{th('connected', 'Connected')}{th('status', 'Status')}</tr></thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id}>
                <td className="mono">U{d.u}</td><td>{d.name}</td><td className="muted">{d.model}</td>
                <td>{d.h}U</td><td>{d.ports}</td><td>{d.connected}</td>
                <td><span className={`status-dot ${d.status}`}>{STATUS[d.status]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <div className="empty">Nothing matches that filter.</div>}
      </div>
    </div>
  );
}

export function Tickets({ site, setTickets }) {
  const [title, setTitle] = useState('');
  const [device, setDevice] = useState('');
  const [priority, setPriority] = useState('Medium');
  const devices = site.racks.flatMap((r) => r.devices);
  const add = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTickets([{ id: `t${Date.now()}`, title: title.trim(), device, priority, done: false }, ...site.tickets]);
    setTitle('');
  };
  return (
    <div className="view-body">
      <h2>Tickets</h2>
      <form className="toolrow" onSubmit={add}>
        <input className="field" style={{ flex: '1 1 220px', height: 34 }} placeholder="What needs doing?" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Ticket title" />
        <select className="field" style={{ height: 34 }} value={device} onChange={(e) => setDevice(e.target.value)} aria-label="Device">
          <option value="">No device</option>
          {devices.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
        </select>
        <select className="field" style={{ height: 34 }} value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <button className="btn primary" style={{ height: 34 }} type="submit">Add ticket</button>
      </form>
      <div className="table-wrap">
        <table className="data">
          <tbody>
            {site.tickets.map((t) => (
              <tr key={t.id}>
                <td style={{ width: 32 }}><input type="checkbox" checked={t.done} aria-label={`Done: ${t.title}`} onChange={() => setTickets(site.tickets.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} /></td>
                <td style={{ textDecoration: t.done ? 'line-through' : 'none', color: t.done ? 'var(--text-faint)' : undefined }}>{t.title}</td>
                <td className="muted">{t.device}</td><td>{t.priority}</td>
                <td style={{ textAlign: 'right' }}><button className="btn ghost sm" onClick={() => setTickets(site.tickets.filter((x) => x.id !== t.id))}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!site.tickets.length && <div className="empty">No tickets yet.</div>}
      </div>
    </div>
  );
}

/** Wiring diagram: devices as boxes in a column, links drawn between them. */
export function Diagram({ rack }) {
  const devs = [...rack.devices].sort((a, b) => b.u - a.u);
  const rowH = 38; const w = 520; const left = 40; const bw = 220;
  const y = Object.fromEntries(devs.map((d, i) => [d.id, 20 + i * rowH + 14]));
  const colors = { blue: '#2f7bff', gray: '#7f8c9b', yellow: '#f2b21c', orange: '#ff8a1f', purple: '#a24bff', red: '#e0392b' };
  const h = devs.length * rowH + 40;
  return (
    <div className="view-body">
      <h2>{rack.name}: wiring diagram</h2>
      <div className="diagram">
        <svg width={w} height={h} role="img" aria-label="Wiring diagram">
          {rack.cables.map(([a, , b, , c], i) => {
            const ya = y[a]; const yb = y[b];
            if (ya === undefined || yb === undefined) return null;
            const off = 30 + ((i * 17) % 120);
            return <path key={i} d={`M ${left + bw} ${ya} C ${left + bw + off} ${ya}, ${left + bw + off} ${yb}, ${left + bw} ${yb}`} fill="none" stroke={colors[c]} strokeWidth="1.6" opacity="0.8" />;
          })}
          {devs.map((d) => (
            <g key={d.id}>
              <rect x={left} y={y[d.id] - 14} width={bw} height="28" rx="5" fill="var(--surface-3)" stroke="var(--border)" />
              <text x={left + 10} y={y[d.id] + 4} fontSize="12" fill="var(--text)">{d.name}</text>
              <text x={left - 8} y={y[d.id] + 4} fontSize="10.5" fill="var(--text-faint)" textAnchor="end" fontFamily="var(--font-mono)">U{d.u}</text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export function Network({ rack }) {
  const names = byName(rack);
  const pairs = {};
  rack.cables.forEach(([a, , b]) => { const k = [a, b].sort().join('|'); pairs[k] = (pairs[k] || 0) + 1; });
  const rows = Object.entries(pairs).map(([k, n]) => { const [a, b] = k.split('|'); return { a: names[a]?.name, b: names[b]?.name, n }; }).sort((x, y) => y.n - x.n);
  return (
    <div className="view-body">
      <h2>{rack.name}: network links</h2>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>From</th><th>To</th><th>Cables</th></tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}><td>{r.a}</td><td>{r.b}</td><td>{r.n}</td></tr>)}</tbody>
        </table>
        {!rows.length && <div className="empty">No cables recorded in this rack yet.</div>}
      </div>
    </div>
  );
}

export function PortFinder({ rack }) {
  const [q, setQ] = useState('');
  const names = byName(rack);
  const rows = rack.cables.flatMap(([a, pa, b, pb, c]) => [
    { dev: names[a]?.name, port: pa, to: names[b]?.name, toPort: pb, c },
    { dev: names[b]?.name, port: pb, to: names[a]?.name, toPort: pa, c },
  ]).filter((r) => `${r.dev} ${r.to} port ${r.port}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="view-body">
      <h2>Port finder</h2>
      <div className="toolrow">
        <input className="field" style={{ width: 280, height: 34 }} placeholder="Search a device or port, e.g. SW01 port 5" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search ports" />
        <span className="muted small">{rows.length} connections</span>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Device</th><th>Port</th><th>Goes to</th><th>Their port</th><th>Cable</th></tr></thead>
          <tbody>{rows.slice(0, 200).map((r, i) => <tr key={i}><td>{r.dev}</td><td className="mono">{r.port}</td><td>{r.to}</td><td className="mono">{r.toPort}</td><td>{r.c}</td></tr>)}</tbody>
        </table>
        {!rows.length && <div className="empty">No connections match.</div>}
      </div>
    </div>
  );
}

export function Checks({ site }) {
  const issues = [];
  site.racks.forEach((r) => {
    r.devices.forEach((d) => {
      if (d.status === 'flagged') issues.push({ k: `f-${d.id}`, t: `${d.name} is flagged`, d: `${r.name}, U${d.u}. Someone marked this device as needing attention.` });
      if (d.status === 'to-confirm') issues.push({ k: `c-${d.id}`, t: `${d.name} is waiting to be confirmed`, d: `${r.name}, U${d.u}. Walk past and check it matches the record.`, soft: true });
    });
  });
  return (
    <div className="view-body">
      <h2>Checks</h2>
      <p className="muted small" style={{ marginBottom: 12 }}>Problems found automatically from your records. Flagged devices count in the Upkeep badge.</p>
      <div className="table-wrap">
        <table className="data"><tbody>
          {issues.map((i) => <tr key={i.k}><td style={{ fontWeight: 600 }}>{i.t}</td><td className="muted" style={{ whiteSpace: 'normal' }}>{i.d}</td></tr>)}
        </tbody></table>
        {!issues.length && <div className="empty">Everything checks out.</div>}
      </div>
    </div>
  );
}

export function Maintenance({ site }) {
  return (
    <div className="view-body">
      <h2>Maintenance</h2>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Device</th><th>Rack</th><th>Suggested</th></tr></thead>
          <tbody>
            {site.racks.flatMap((r) => r.devices.filter((d) => ['switch48', 'switch24', 'ups', 'dark'].includes(d.kind)).map((d) => (
              <tr key={d.id}><td>{d.name}</td><td>{r.name}</td><td className="muted">{d.kind === 'ups' ? 'Test battery every 6 months' : 'Dust and firmware review every 12 months'}</td></tr>
            )))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Emergency({ site, notes, setNotes }) {
  const order = [...site.racks.flatMap((r) => r.devices)].sort((a, b) => b.u - a.u);
  return (
    <div className="view-body">
      <h2>Emergency</h2>
      <div className="prose">
        <p className="muted">A one-page plan for when the network is down. Fill in who to call, then print it and keep a copy in the closet.</p>
        <div><h3>Who to call</h3><textarea aria-label="Emergency contacts" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={'Internet provider: …\nIT contact: …\nElectrician: …'} /></div>
        <div>
          <h3>Suggested power-down order (top to bottom)</h3>
          <ol>{order.map((d) => <li key={d.id}>{d.name} <span className="faint">(U{d.u})</span></li>)}</ol>
        </div>
        <div><button className="btn" onClick={() => window.print()}>Print this page</button></div>
      </div>
    </div>
  );
}

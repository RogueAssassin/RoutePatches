import React, { useState } from 'react';

export function SitesPage({ sites, createSite, open }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    createSite(name.trim(), code.trim().toUpperCase());
    setName(''); setCode('');
  };
  return (
    <div className="page-scroll">
      <div className="wrap">
        <h1>Your sites</h1>
        <p className="lede">Every building, closet and rack you document lives here. All of it is free.</p>
        {sites.map((s) => (
          <div key={s.id} className="site-card">
            <div>
              <div className="title">{s.name}</div>
              <div className="muted small">{s.code ? `${s.code} · ` : ''}{s.racks.length} racks</div>
            </div>
            <button className="btn" onClick={() => open(s)}>Open</button>
          </div>
        ))}
        <form className="toolrow" onSubmit={submit} style={{ marginTop: 18 }}>
          <input className="field" style={{ flex: '1 1 220px', height: 36 }} placeholder="New site name" value={name} onChange={(e) => setName(e.target.value)} aria-label="New site name" />
          <input className="field" style={{ width: 90, height: 36 }} placeholder="Code" maxLength={5} value={code} onChange={(e) => setCode(e.target.value)} aria-label="Site code" />
          <button className="btn primary" type="submit">Add site</button>
        </form>
      </div>
    </div>
  );
}

export function LibraryPage({ models, addModel }) {
  const [name, setName] = useState('');
  const [h, setH] = useState(1);
  const [ports, setPorts] = useState(8);
  const [q, setQ] = useState('');
  const shown = models.filter((m) => m.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="page-scroll">
      <div className="wrap">
        <h1>Equipment library</h1>
        <p className="lede">Models you can place in a rack. Add your own: there is no limit.</p>
        <div className="toolrow">
          <input className="field" style={{ width: 260, height: 34 }} placeholder="Search models" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search models" />
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Model</th><th>Height</th><th>Ports</th></tr></thead>
            <tbody>{shown.map((m) => <tr key={m.name}><td>{m.name}</td><td>{m.h}U</td><td>{m.ports}</td></tr>)}</tbody>
          </table>
        </div>
        <form className="toolrow" style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); if (name.trim()) { addModel({ name: name.trim(), h: Number(h) || 1, ports: Number(ports) || 0 }); setName(''); } }}>
          <input className="field" style={{ flex: '1 1 200px', height: 34 }} placeholder="Model name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Model name" />
          <input className="field" type="number" min="1" max="12" style={{ width: 70, height: 34 }} value={h} onChange={(e) => setH(e.target.value)} aria-label="Height in U" />
          <input className="field" type="number" min="0" max="96" style={{ width: 80, height: 34 }} value={ports} onChange={(e) => setPorts(e.target.value)} aria-label="Number of ports" />
          <button className="btn primary" type="submit">Add model</button>
        </form>
      </div>
    </div>
  );
}

const STEPS = [
  { q: 'Is the device powered on (any lights at all)?', fix: 'Check the power lead and the UPS or power strip it plugs into, then try another outlet.' },
  { q: 'Is the link light on for the port you are using?', fix: 'Reseat the cable at both ends, then swap in a cable you know works. Try the next port.' },
  { q: 'Does the other end of the cable show a link light?', fix: 'Trace the cable through the patch panel. A wrong or loose patch is the most common cause.' },
  { q: 'Can the device reach its gateway (the router or firewall)?', fix: 'Check the uplink between the switch and the router, and look for a flagged device in the rack.' },
  { q: 'Can it reach the internet?', fix: 'Look at the ISP router and WAN appliance. Call your provider if their lights show a fault.' },
];

export function TroubleshootingPage() {
  const [i, setI] = useState(0);
  const [done, setDone] = useState(null);
  const answer = (yes) => {
    if (yes) { if (i + 1 >= STEPS.length) setDone('All checks passed. The problem may be on the device itself, or intermittent. Log a ticket and watch it.'); else setI(i + 1); }
    else setDone(STEPS[i].fix);
  };
  return (
    <div className="page-scroll">
      <div className="wrap">
        <h1>Troubleshooting</h1>
        <p className="lede">Answer a few yes/no questions to narrow down a dead port or device.</p>
        <div className="card" style={{ maxWidth: 560 }}>
          {done ? (
            <>
              <h3 style={{ marginBottom: 8 }}>Try this</h3>
              <p style={{ marginBottom: 14 }}>{done}</p>
              <button className="btn" onClick={() => { setI(0); setDone(null); }}>Start again</button>
            </>
          ) : (
            <>
              <div className="faint small" style={{ marginBottom: 6 }}>Step {i + 1} of {STEPS.length}</div>
              <p style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>{STEPS[i].q}</p>
              <div style={{ display: 'flex', gap: 8 }}><button className="btn primary" onClick={() => answer(true)}>Yes</button><button className="btn" onClick={() => answer(false)}>No</button></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

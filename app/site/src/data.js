// Demo data for the example site. Everything here is invented sample content.
// kind: how the front of the device is drawn in 3D
const D = (id, name, model, u, h, kind, ports, connected, status, extra = {}) =>
  ({ id, name, model, u, h, kind, ports, connected, status, ...extra });

export function makeDemo() {
  const devices = [
    D('pp-a', 'Patch Panel A', '24-Port Cat6 Patch Panel', 24, 1, 'patch', 24, 14, 'confirmed'),
    D('sw01', 'Core Switch SW01', 'Ruckus ICX7150-48P', 23, 1, 'switch48', 52, 20, 'confirmed'),
    D('sw02', 'Office Switch SW02', 'HP ProCurve 2510-24 (J9019B)', 22, 1, 'switch24', 26, 8, 'confirmed'),
    D('gw', 'Guest Wi-Fi Gateway', 'Summit360 Gateway', 21, 1, 'appliance', 4, 2, 'to-confirm'),
    D('wan', 'WAN Bonding Appliance', 'Velocity VBand', 20, 1, 'appliance', 4, 3, 'to-confirm'),
    D('sw03', '5-Port Switch SW03', 'TP-Link TL-SG705', 18, 1, 'mini', 5, 3, 'confirmed', { shelf: true }),
    D('rt', 'Back-Office Router', 'TP-Link Router (5-port)', 18, 1, 'mini', 5, 3, 'confirmed', { shelf: true }),
    D('fw', 'PMS Firewall', 'Fortinet FortiGate (desktop)', 17, 1, 'mini', 6, 3, 'confirmed', { shelf: true }),
    D('kvm1', 'Remote KVM 1', 'JetKVM JetKVM', 17, 1, 'mini', 1, 1, 'confirmed', { shelf: true }),
    D('kvm2', 'Remote KVM 2', 'JetKVM JetKVM', 17, 1, 'mini', 1, 1, 'confirmed', { shelf: true }),
    D('brt', 'Backup Router', 'Ubiquiti EdgeRouter X', 16, 1, 'mini', 5, 1, 'flagged', { shelf: true }),
    D('isp', 'ISP Router', 'Adtran ISP Router', 16, 1, 'mini', 2, 1, 'confirmed', { shelf: true }),
    D('pbx', 'Phone System (PBX)', 'PBX', 13, 2, 'dark', 4, 1, 'confirmed'),
    D('nvr', 'Camera NVR', 'DVR / NVR', 12, 1, 'dark', 4, 1, 'confirmed'),
    D('dvr2', 'DVR 2', 'DVR / NVR', 11, 1, 'dark', 4, 0, 'to-confirm'),
    D('dvr1', 'DVR 1', 'DVR / NVR', 10, 1, 'dark', 4, 1, 'confirmed'),
    D('ups', 'UPS', 'UPS (2U)', 1, 2, 'ups', 0, 0, 'confirmed'),
  ];
  // Cables: [deviceA, portA, deviceB, portB, colour]
  const C = [
    ['pp-a', 1, 'sw01', 1, 'blue'], ['pp-a', 2, 'sw01', 2, 'blue'], ['pp-a', 3, 'sw01', 3, 'blue'],
    ['pp-a', 4, 'sw01', 4, 'blue'], ['pp-a', 5, 'sw01', 5, 'blue'], ['pp-a', 6, 'sw01', 6, 'blue'],
    ['pp-a', 7, 'sw01', 7, 'gray'], ['pp-a', 8, 'sw01', 8, 'gray'], ['pp-a', 9, 'sw01', 9, 'gray'],
    ['pp-a', 10, 'sw02', 1, 'gray'], ['pp-a', 11, 'sw02', 2, 'gray'], ['pp-a', 12, 'sw02', 3, 'gray'],
    ['pp-a', 13, 'sw02', 4, 'gray'], ['pp-a', 14, 'sw02', 5, 'gray'],
    ['sw01', 20, 'sw02', 25, 'orange'], ['sw01', 21, 'gw', 1, 'yellow'], ['sw01', 22, 'wan', 1, 'yellow'],
    ['sw01', 23, 'sw03', 1, 'blue'], ['sw01', 24, 'rt', 1, 'blue'], ['sw01', 25, 'fw', 1, 'blue'],
    ['sw01', 26, 'kvm1', 1, 'purple'], ['sw01', 27, 'kvm2', 1, 'purple'], ['sw01', 28, 'pbx', 1, 'gray'],
    ['sw01', 29, 'nvr', 1, 'gray'], ['sw01', 30, 'dvr1', 1, 'gray'], ['sw01', 31, 'brt', 1, 'blue'],
    ['sw02', 10, 'sw03', 2, 'blue'], ['sw02', 11, 'rt', 2, 'blue'], ['sw02', 12, 'gw', 2, 'yellow'],
    ['wan', 2, 'isp', 1, 'red'], ['wan', 3, 'fw', 2, 'red'], ['rt', 3, 'isp', 2, 'orange'],
    ['fw', 3, 'sw03', 3, 'blue'],
  ];
  return {
    id: 'demo-example-inn',
    name: 'Example Inn & Suites',
    code: 'EXI',
    demo: false,
    racks: [
      { id: 'mdf', name: 'MDF Rack', location: 'MDF', size: 24, kind: 'Floor rack', devices, cables: C },
      {
        id: 'front-desk', name: 'Front Desk Cabinet', location: 'Front Desk', size: 6, kind: 'Wall cabinet', cables: [],
        devices: [
          D('fd-sw', 'Front Desk Switch', 'Netgear GS108', 6, 1, 'mini', 8, 3, 'confirmed'),
          D('fd-pp', 'Patch Panel FD', '12-Port Cat6 Patch Panel', 5, 1, 'patch', 12, 3, 'confirmed'),
        ],
      },
    ],
    unracked: [
      { id: 'u1', name: 'GM Office PC', model: '', group: 'Endpoint / other' },
      { id: 'u2', name: 'Front Desk PC 1', model: '', group: 'Endpoint / other' },
      { id: 'u3', name: 'Fiber ONT', model: '', group: 'Endpoint / other' },
      { id: 'u4', name: 'Pool Controller', model: '', group: 'Endpoint / other' },
    ],
    tickets: [
      { id: 't1', title: 'Replace fan on Core Switch SW01', device: 'Core Switch SW01', priority: 'Medium', done: false },
      { id: 't2', title: 'Label the unmarked patch cables on U24', device: 'Patch Panel A', priority: 'Low', done: false },
    ],
  };
}

export const rackStats = (rack) => {
  const used = rack.devices.reduce((n, d) => n + (d.shelf ? 0 : d.h), 0);
  // shelf devices share a single unit per position
  const shelfUnits = new Set(rack.devices.filter((d) => d.shelf).map((d) => d.u));
  const usedU = used + shelfUnits.size;
  const ports = rack.devices.reduce((n, d) => n + d.ports, 0);
  const connected = rack.devices.reduce((n, d) => n + d.connected, 0);
  return { usedU, ports, connected };
};

export const freeRuns = (rack) => {
  const taken = new Set();
  rack.devices.forEach((d) => { for (let i = 0; i < d.h; i++) taken.add(d.u + i); });
  const runs = [];
  let start = null;
  for (let u = 1; u <= rack.size + 1; u++) {
    const free = u <= rack.size && !taken.has(u);
    if (free && start === null) start = u;
    if (!free && start !== null) { runs.push([start, u - 1]); start = null; }
  }
  // biggest first, then top-down, like the original lists them
  return runs.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]) || b[0] - a[0]);
};

export const STATUS = {
  confirmed: 'Confirmed',
  'to-confirm': 'To confirm',
  flagged: 'Flagged',
};

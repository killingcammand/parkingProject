const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const zones = [
  { code: 'A', name: 'Zone A' },
  { code: 'B', name: 'Zone B' },
  { code: 'C', name: 'Zone C' },
  { code: 'D', name: 'Zone D' },
  { code: 'E', name: 'Zone E' }
];

const slots = [
  { id: 'A-101', label: '101', zone: 'A', level: 'Ground', type: 'car', status: 'available', sensor: { id: 'ESP-A101', online: true, rssi: -60 } },
  { id: 'A-102', label: '102', zone: 'A', level: 'Ground', type: 'car', status: 'occupied', sensor: { id: 'ESP-A102', online: true, rssi: -58 } },
  { id: 'A-103', label: '103', zone: 'A', level: 'Ground', type: 'car', status: 'available', sensor: { id: 'ESP-A103', online: true, rssi: -61 } },
  { id: 'B-201', label: '201', zone: 'B', level: 'Level1', type: 'car', status: 'reserved', sensor: { id: 'ESP-B201', online: true, rssi: -55 } },
  { id: 'B-202', label: '202', zone: 'B', level: 'Level1', type: 'car', status: 'available', sensor: { id: 'ESP-B202', online: true, rssi: -57 } },
  { id: 'C-301', label: '301', zone: 'C', level: 'Level2', type: 'electric', status: 'available', sensor: { id: 'ESP-C301', online: true, rssi: -59 } },
  { id: 'C-302', label: '302', zone: 'C', level: 'Level2', type: 'electric', status: 'occupied', sensor: { id: 'ESP-C302', online: true, rssi: -62 } },
  { id: 'D-401', label: '401', zone: 'D', level: 'Level3', type: 'car', status: 'available', sensor: { id: 'ESP-D401', online: true, rssi: -60 } },
  { id: 'D-402', label: '402', zone: 'D', level: 'Level3', type: 'car', status: 'maintenance', sensor: { id: 'ESP-D402', online: true, rssi: -63 } },
  { id: 'E-501', label: '501', zone: 'E', level: 'Basement', type: 'car', status: 'available', sensor: { id: 'ESP-E501', online: true, rssi: -67 } },
  { id: 'E-502', label: '502', zone: 'E', level: 'Basement', type: 'car', status: 'available', sensor: { id: 'ESP-E502', online: true, rssi: -67 } },
  { id: 'E-503', label: '503', zone: 'E', level: 'Basement', type: 'car', status: 'available', sensor: { id: 'ESP-E503', online: true, rssi: -67 } },
  { id: 'E-504', label: '504', zone: 'E', level: 'Basement', type: 'car', status: 'available', sensor: { id: 'ESP-E504', online: true, rssi: -67 } },
  { id: 'E-505', label: '505', zone: 'E', level: 'Basement', type: 'car', status: 'available', sensor: { id: 'ESP-E505', online: true, rssi: -67 } }
];

const reservations = [
  { id: 'r1', slotId: 'B-201', user: 'john.doe@university.edu', vehicle: 'ABC-1234', start: '2024-01-15T21:30:00.000Z', end: '2024-01-15T23:30:00.000Z', status: 'active' },
  { id: 'r2', slotId: 'C-302', user: 'sarah.wilson@university.edu', vehicle: 'XYZ-5678', start: '2024-01-15T21:00:00.000Z', end: '2024-01-15T23:00:00.000Z', status: 'active' }
];

fs.writeFileSync(path.join(DATA_DIR, 'zones.json'), JSON.stringify(zones, null, 2));
fs.writeFileSync(path.join(DATA_DIR, 'slots.json'), JSON.stringify(slots, null, 2));
fs.writeFileSync(path.join(DATA_DIR, 'reservations.json'), JSON.stringify(reservations, null, 2));
fs.writeFileSync(path.join(DATA_DIR, 'analytics.json'), JSON.stringify({}, null, 2));

console.log('Seeded sample data ✔');

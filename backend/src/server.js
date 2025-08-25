const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');
const dayjs = require('dayjs');
const { v4: uuidv4 } = require('uuid');
const http = require('http');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 4000;
const SIMULATOR = process.env.SIMULATOR !== '0'; // default on

const DATA_DIR = path.join(__dirname, 'data');
const FILES = {
  slots: path.join(DATA_DIR, 'slots.json'),
  reservations: path.join(DATA_DIR, 'reservations.json'),
  zones: path.join(DATA_DIR, 'zones.json'),
  analytics: path.join(DATA_DIR, 'analytics.json')
};

function load(file) { try { return JSON.parse(fs.readFileSync(file, 'utf-8')); } catch { return [] } }
function save(file, data) { fs.writeFileSync(file, JSON.stringify(data, null, 2)); }

let slots = load(FILES.slots);
let reservations = load(FILES.reservations);
let zones = load(FILES.zones);
let analytics = load(FILES.analytics);

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*', credentials: true } });

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const validStatuses = ['available','occupied','reserved','maintenance','disabled'];
function calcSummary() {
  const total = slots.length;
  const available = slots.filter(s => s.status === 'available').length;
  const occupied = slots.filter(s => s.status === 'occupied').length;
  const reserved = slots.filter(s => s.status === 'reserved').length;
  const disabled = slots.filter(s => s.status === 'disabled').length;
  const onlineSensors = slots.filter(s => s.sensor && s.sensor.online).length;
  const occupancyRate = total ? +(occupied / total * 100).toFixed(1) : 0;
  return { total, available, occupied, reserved, disabled,
    sensorsOnline: onlineSensors, sensorsTotal: slots.filter(s => s.sensor).length,
    occupancyRate, lastUpdate: dayjs().toISOString() };
}
function pushSummary() { const sum = calcSummary(); io.emit('summary', sum); return sum; }
function pushSlotUpdate(slot) { io.emit('slot:update', slot); }

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/zones', (_req, res) => res.json({ zones }));
app.get('/api/summary', (_req, res) => res.json(pushSummary()));

app.get('/api/slots', (req, res) => {
  const { zone, level, status, q } = req.query;
  let result = [...slots];
  if (zone) result = result.filter(s => s.zone.toLowerCase() === String(zone).toLowerCase());
  if (level) result = result.filter(s => String(s.level).toLowerCase() === String(level).toLowerCase());
  if (status) result = result.filter(s => s.status === status);
  if (q) {
    const qq = String(q).toLowerCase();
    result = result.filter(s => s.id.toLowerCase().includes(qq) || s.label.toLowerCase().includes(qq));
  }
  res.json({ total: result.length, slots: result });
});

app.get('/api/slots/:id', (req, res) => {
  const slot = slots.find(s => s.id === req.params.id);
  if (!slot) return res.status(404).json({ message: 'Slot not found' });
  res.json(slot);
});

app.patch('/api/slots/:id', (req, res) => {
  const slot = slots.find(s => s.id === req.params.id);
  if (!slot) return res.status(404).json({ message: 'Slot not found' });
  const { status, label, type, zone, level, sensor } = req.body;
  if (status && !validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  if (status) slot.status = status;
  if (label) slot.label = label;
  if (type) slot.type = type;
  if (zone) slot.zone = zone;
  if (level) slot.level = level;
  if (sensor) slot.sensor = { ...slot.sensor, ...sensor };
  slot.updatedAt = dayjs().toISOString();
  save(FILES.slots, slots);
  pushSlotUpdate(slot);
  pushSummary();
  res.json(slot);
});

app.post('/api/slots', (req, res) => {
  const { label, zone, level, type='car', sensorId } = req.body;
  if (!label || !zone || !level) return res.status(400).json({ message: 'label, zone, level required' });
  const id = `${zone[0].toUpperCase()}-${label}`;
  const newSlot = {
    id, label, zone, level, type, status: 'available',
    sensor: sensorId ? { id: sensorId, online: true, rssi: -60 } : null,
    createdAt: dayjs().toISOString(), updatedAt: dayjs().toISOString()
  };
  slots.push(newSlot);
  save(FILES.slots, slots);
  pushSummary();
  res.status(201).json(newSlot);
});

app.delete('/api/slots/:id', (req, res) => {
  const idx = slots.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Slot not found' });
  const [removed] = slots.splice(idx, 1);
  save(FILES.slots, slots);
  pushSummary();
  res.json({ deleted: removed.id });
});

app.get('/api/reservations', (_req, res) => res.json({ reservations }));

app.post('/api/reservations', (req, res) => {
  const { slotId, user, vehicle, start, end } = req.body;
  if (!slotId || !user || !start || !end) return res.status(400).json({ message: 'slotId, user, start, end required' });
  const slot = slots.find(s => s.id === slotId);
  if (!slot) return res.status(404).json({ message: 'Slot not found' });
  const id = uuidv4();
  const r = { id, slotId, user, vehicle: vehicle || 'Unknown', start, end, status: 'active', createdAt: new Date().toISOString() };
  reservations.push(r);
  slot.status = 'reserved';
  slot.updatedAt = new Date().toISOString();
  save(FILES.reservations, reservations);
  save(FILES.slots, slots);
  pushSlotUpdate(slot);
  pushSummary();
  res.status(201).json(r);
});

app.delete('/api/reservations/:id', (req, res) => {
  const idx = reservations.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Reservation not found' });
  const [r] = reservations.splice(idx, 1);
  const slot = slots.find(s => s.id === r.slotId);
  if (slot && slot.status === 'reserved') { slot.status = 'available'; slot.updatedAt = new Date().toISOString(); }
  save(FILES.reservations, reservations);
  save(FILES.slots, slots);
  pushSlotUpdate(slot);
  pushSummary();
  res.json({ canceled: r.id });
});

app.get('/api/analytics', (_req, res) => {
  const zoneCounts = {};
  for (const z of zones) zoneCounts[z.code] = { zone: z.code, available: 0, occupied: 0, reserved: 0 };
  for (const s of slots) {
    const z = zoneCounts[s.zone] || (zoneCounts[s.zone] = { zone: s.zone, available:0, occupied:0, reserved:0 });
    if (s.status === 'available') z.available++;
    if (s.status === 'occupied') z.occupied++;
    if (s.status === 'reserved') z.reserved++;
  }
  const hours = Array.from({length:24}, (_,h) => ({
    hour: `${h}:00`,
    occupancy: Math.round(20 + 60 * Math.abs(Math.sin(h/24 * Math.PI*2)))
  }));
  res.json({ zoneCounts: Object.values(zoneCounts), hourly: hours, capacity: slots.length, summary: calcSummary() });
});

app.post('/api/sensor-events', (req, res) => {
  const { slotId, present, rssi } = req.body;
  const slot = slots.find(s => s.id === slotId);
  if (!slot) return res.status(404).json({ message: 'Slot not found' });
  slot.status = present ? 'occupied' : 'available';
  slot.sensor = slot.sensor || { id: `ESP-${slotId}` };
  slot.sensor.rssi = rssi ?? slot.sensor.rssi ?? -60;
  slot.sensor.online = true;
  slot.updatedAt = new Date().toISOString();
  save(FILES.slots, slots);
  pushSlotUpdate(slot);
  pushSummary();
  res.json({ ok: true });
});

io.on('connection', (socket) => {
  socket.emit('summary', calcSummary());
  socket.emit('slots:init', slots);
});

function startSimulator() {
  if (!SIMULATOR) return;
  setInterval(() => {
    if (slots.length === 0) return;
    const i = Math.floor(Math.random() * slots.length);
    const s = slots[i];
    const transitions = {
      'available': ['occupied','reserved','maintenance','available'],
      'occupied': ['available','occupied','occupied','maintenance'],
      'reserved': ['available','occupied','reserved'],
      'maintenance': ['available','maintenance'],
      'disabled': ['disabled','available']
    };
    const nexts = transitions[s.status] || ['available'];
    const next = nexts[Math.floor(Math.random()*nexts.length)];
    if (next !== s.status) {
      s.status = next;
      s.updatedAt = new Date().toISOString();
      if (!s.sensor) s.sensor = { id: `ESP-${s.id}`, online: true, rssi: -55 };
      pushSlotUpdate(s);
      save(FILES.slots, slots);
      pushSummary();
    }
  }, 3500);
}

server.listen(PORT, () => {
  console.log(`SmartPark API on http://localhost:${PORT}`);
  startSimulator();
});

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Parse CLI arguments
const args = process.argv.slice(2);
let mapPath = 'map.ascii';
let bookingsPath = 'bookings.json';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--map' && args[i + 1]) mapPath = args[i + 1];
  if (args[i] === '--bookings' && args[i + 1]) bookingsPath = args[i + 1];
}

// Load data from files
function loadMap(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  return content.trim().split('\n');
}

function loadBookings(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(content);
}

const mapGrid = loadMap(mapPath);
const guests = loadBookings(bookingsPath);

// Create guest lookup (room -> guestName)
const guestMap = {};
guests.forEach(guest => {
  guestMap[guest.room] = guest.guestName;
});

// In-memory cabana booking state
const bookedCabanas = new Set();

// Parse map to find cabana positions
function parseMapCabanas() {
  const cabanas = [];
  mapGrid.forEach((row, rowIdx) => {
    for (let colIdx = 0; colIdx < row.length; colIdx++) {
      if (row[colIdx] === 'W') {
        cabanas.push({ row: rowIdx, col: colIdx });
      }
    }
  });
  return cabanas;
}

const allCabanas = parseMapCabanas();

// API: Get map data
app.get('/api/map', (req, res) => {
  const mapData = mapGrid.map((row, rowIdx) => {
    return Array.from(row).map((cell, colIdx) => {
      if (cell === 'W') {
        const cabanasAtPos = allCabanas.filter(c => c.row === rowIdx && c.col === colIdx);
        const cabanasKey = cabanasAtPos.length > 0 ? `${rowIdx}-${colIdx}` : null;
        const isBooked = cabanasKey && bookedCabanas.has(cabanasKey);
        return { type: 'W', booked: isBooked, id: cabanasKey };
      }
      return { type: cell };
    });
  });

  res.json({
    grid: mapData,
    width: Math.max(...mapGrid.map(row => row.length)),
    height: mapGrid.length,
    legend: {
      'W': 'cabana',
      'p': 'pool',
      '#': 'path',
      'c': 'chalet',
      '.': 'empty space'
    }
  });
});

// API: Get guests (for validation)
app.get('/api/guests', (req, res) => {
  res.json(Object.entries(guestMap).map(([room, name]) => ({ room, name })));
});

// API: Validate guest
app.post('/api/validate-guest', (req, res) => {
  const { room, name } = req.body;
  const isValid = !!(guestMap[room] && guestMap[room].toLowerCase() === name.toLowerCase());
  res.json({ valid: isValid });
});

// API: Book cabana
app.post('/api/book-cabana', (req, res) => {
  const { cabanasId, room, name } = req.body;

  // Validate guest
  if (!guestMap[room] || guestMap[room].toLowerCase() !== name.toLowerCase()) {
    return res.status(400).json({ error: 'Invalid room number or guest name' });
  }

  // Check if cabana is already booked
  if (bookedCabanas.has(cabanasId)) {
    return res.status(400).json({ error: 'This cabana has already been booked' });
  }

  // Book the cabana
  bookedCabanas.add(cabanasId);
  res.json({ success: true, message: 'Cabana booked successfully!' });
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Using map: ${mapPath}`);
  console.log(`Using bookings: ${bookingsPath}`);
});

module.exports = app;

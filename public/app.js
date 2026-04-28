let mapData = null;
let currentCabanaId = null;

document.addEventListener('DOMContentLoaded', loadMap);

async function loadMap() {
  try {
    const response = await fetch('/api/map');
    mapData = await response.json();
    renderMap();
  } catch (error) {
    console.error('Failed to load map:', error);
    document.getElementById('map').innerHTML = 'Error loading map';
  }
}

function renderMap() {
  const mapElement = document.getElementById('map');
  mapElement.innerHTML = '';

  mapData.grid.forEach((row, rowIdx) => {
    const rowDiv = document.createElement('div');
    row.forEach((cell, colIdx) => {
      const span = document.createElement('span');
      span.className = `cell ${getCellClass(cell)}`;
      span.textContent = cell.type;

      if (cell.type === 'W') {
        span.onclick = () => onCabanaClick(cell);
      }

      rowDiv.appendChild(span);
    });
    const br = document.createElement('br');
    rowDiv.appendChild(br);
    mapElement.appendChild(rowDiv);
  });
}

function getCellClass(cell) {
  if (cell.type === 'W') {
    return `cabana ${cell.booked ? 'booked' : ''}`;
  }
  if (cell.type === 'p') return 'pool';
  if (cell.type === '#') return 'path';
  if (cell.type === 'c') return 'chalet';
  return 'empty';
}

function onCabanaClick(cell) {
  if (cell.booked) {
    showUnavailableMessage(cell);
  } else {
    currentCabanaId = cell.id;
    openBookingModal();
  }
}

function showUnavailableMessage(cell) {
  const modal = document.getElementById('info-modal');
  document.getElementById('info-message').textContent = 'Sorry, this cabana has already been booked. Please choose another one.';
  modal.classList.remove('hidden');
}

function openBookingModal() {
  const modal = document.getElementById('booking-modal');
  document.getElementById('booking-form').reset();
  document.getElementById('form-error').textContent = '';
  modal.classList.remove('hidden');
  document.getElementById('room').focus();
}

function closeModal() {
  document.getElementById('booking-modal').classList.add('hidden');
  document.getElementById('info-modal').classList.add('hidden');
}

function backToMap() {
  document.getElementById('confirmation-modal').classList.add('hidden');
  loadMap();
}

async function submitBooking(event) {
  event.preventDefault();

  const room = document.getElementById('room').value.trim();
  const name = document.getElementById('name').value.trim();
  const errorElement = document.getElementById('form-error');

  errorElement.textContent = '';

  try {
    const response = await fetch('/api/book-cabana', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cabanasId: currentCabanaId, room, name })
    });

    const result = await response.json();

    if (response.ok) {
      showConfirmation(room, name);
    } else {
      errorElement.textContent = result.error || 'Booking failed';
    }
  } catch (error) {
    errorElement.textContent = 'An error occurred. Please try again.';
    console.error('Booking error:', error);
  }
}

function showConfirmation(room, name) {
  document.getElementById('booking-modal').classList.add('hidden');
  document.getElementById('confirmation-message').textContent = `Room ${room} (${name}) has been booked! Your cabana awaits. 🎉`;
  document.getElementById('confirmation-modal').classList.remove('hidden');
}

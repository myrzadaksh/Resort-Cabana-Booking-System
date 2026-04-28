# Resort Cabana Booking System

A web application for booking poolside cabanas at luxury resorts. Guests can view a live resort map and book their ideal cabana with just a room number and name validation.

## Quick Start

```bash
# Install dependencies (first run only)
npm install

# Start the application
npm start

# Or use the run script:
./run.sh

# The app will be available at: http://localhost:3000
```

### Using Custom Map or Bookings Files

```bash
npm start -- --map path/to/map.ascii --bookings path/to/bookings.json
# or
./run.sh --map path/to/map.ascii --bookings path/to/bookings.json
```

## Features

- **Interactive Resort Map:** Visual ASCII map of the resort with distinct zones (cabanas, pool, paths, chalets)
- **Real-time Availability:** Cabanas display current booking status—available (green) or booked (red)
- **Guest Validation:** Validate bookings against room number and guest name from the bookings file
- **One-Click Booking:** Simple modal-based booking flow
- **Live Updates:** Map updates immediately after successful booking
- **Error Handling:** Clear, user-friendly error messages for validation failures

## Architecture & Design Decisions

### Backend (Express.js)
- **Single Responsibility:** REST API for map data, guest validation, and booking management
- **In-Memory State:** Cabana bookings stored in memory per session (no database required)
- **File Parsing:** ASCII map and guest list loaded once at startup, parsed into efficient data structures
- **Guest Lookup:** O(1) lookup using object map for room-to-guest validation

**Why Express?**
- Minimal framework overhead
- Perfect for REST APIs at this scale
- Easy to test and review
- No unnecessary dependencies

### Frontend (Vanilla HTML/CSS/JavaScript)
- **No Framework:** Pure HTML/CSS/JavaScript to keep dependencies minimal and code review simple
- **Modal-Based UI:** Three modals handle: booking form, confirmation, and unavailability messages
- **Real-Time Rendering:** Grid-based map with clickable cells; booked cabanas visually distinct
- **Single Page:** All interaction handled via AJAX without page reloads

**Why Vanilla JS?**
- No build step required
- Easier code review (no transpilation)
- Faster initial load
- Sufficient for this use case

### Data Flow
```
User clicks cabana (frontend)
  ↓
Show booking modal
  ↓
Submit form → Validate via API
  ↓
If valid: POST /book-cabana → Update state → Return confirmation
  ↓
Update map rendering (booked cabana now red)
  ↓
Show confirmation modal
```

### Trade-offs Made

1. **No Persistent Storage**
   - Trade-off: Bookings lost on server restart
   - Benefit: Simpler setup, no database overhead, meets requirements

2. **In-Memory Guest List**
   - Trade-off: All guests loaded into memory
   - Benefit: O(1) validation lookups, simpler logic

3. **Single Modal for Errors**
   - Trade-off: Less granular error states
   - Benefit: Simpler frontend, cleaner UX

4. **ASCII Grid Rendering**
   - Trade-off: Less pixel-perfect than image-based tiles
   - Benefit: Simple, works everywhere, loads fast

## File Structure

```
.
├── server.js                 # Express server & API endpoints
├── package.json             # Node.js dependencies
├── run.sh                   # Startup script (handles CLI args)
├── AI.md                    # AI-assisted workflow documentation
├── README.md               # This file
├── map.ascii               # Resort map (ASCII format)
├── bookings.json           # Guest and room data
├── public/
│   ├── index.html          # Frontend HTML structure
│   ├── style.css           # Styling (clean, responsive)
│   └── app.js              # Frontend logic & API interactions
└── __tests__/
    └── server.test.js      # Jest tests for backend API
```

## API Reference

### GET /api/map
Returns the resort map with cabana positions and booking status.

**Response:**
```json
{
  "grid": [
    [{"type": ".", "booked": false}, {"type": "W", "booked": false, "id": "11-2"}]
  ],
  "width": 20,
  "height": 19,
  "legend": {
    "W": "cabana",
    "p": "pool",
    "#": "path",
    "c": "chalet",
    ".": "empty space"
  }
}
```

### POST /api/validate-guest
Validates if a room number and guest name match.

**Request:**
```json
{ "room": "101", "name": "Alice Smith" }
```

**Response:**
```json
{ "valid": true }
```

### POST /api/book-cabana
Books a cabana for a guest.

**Request:**
```json
{ "cabanasId": "11-2", "room": "101", "name": "Alice Smith" }
```

**Success Response (200):**
```json
{ "success": true, "message": "Cabana booked successfully!" }
```

**Error Response (400):**
```json
{ "error": "Invalid room number or guest name" }
```

## Running Tests

```bash
npm test

# For coverage report:
npm test -- --coverage
```

### What's Tested
- **API Response Structure:** Verify /api/map returns correct schema
- **Guest Validation:** Test correct/incorrect credentials, case-insensitivity
- **Booking Logic:** Success cases, invalid credentials, double-booking prevention
- **HTML Serving:** Verify frontend is served correctly

**Test Coverage:**
- ✅ Map endpoint returns valid grid structure
- ✅ Guest validation works with exact and case-insensitive matching
- ✅ Bookings are rejected with invalid room/name
- ✅ Double-booking is prevented
- ✅ Successful bookings are confirmed

## How to Use (User Perspective)

1. **View the Map:** Open http://localhost:3000 to see the resort map
2. **Find a Cabana:** Look for green "W" tiles (available cabanas) or red "W" tiles (booked)
3. **Click to Book:** Click on any available (green) cabana
4. **Enter Details:** Provide your room number and name (must match your booking entry)
5. **Confirm:** Review the confirmation screen
6. **Done:** Your cabana is now booked! Return to map to see it updated (red)

### Troubleshooting

| Issue | Solution |
|-------|----------|
| "Invalid room number or guest name" | Verify your room number and name match exactly (case-insensitive for name) |
| "This cabana has already been booked" | Click a different green cabana |
| Cannot connect to server | Ensure `npm start` is running and port 3000 is available |

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers supported

## Dependencies

### Runtime
- `express` - Web framework

### Development
- `jest` - Testing framework
- `supertest` - HTTP testing library

## Assumptions & Notes

- **Session-based bookings:** All bookings are lost when the server restarts (as per requirements)
- **No Authentication:** Room number + name validation is treated as sufficient authentication
- **Single Resort:** The application assumes a single map file per instance
- **Guest List Immutable:** Guest list is loaded at startup and cannot be modified during runtime
- **Sequential Cabana IDs:** Cabanas are identified by their grid position (row-col format)

## Performance Considerations

- **Map Parsing:** O(rows × cols) on startup
- **Guest Lookup:** O(1) average case
- **Booking Creation:** O(1) set insertion
- **Frontend Rendering:** O(grid size) on each update

For typical resort sizes (20×20 grid, ~100 guests), performance is negligible.

## Future Enhancements (Not Implemented)

- Persistent booking storage (database)
- User authentication & accounts
- Booking management (cancel, modify, history)
- Multi-resort support
- Image-based map tiles
- Price tier selection
- Amenity filters

These were intentionally omitted to keep the solution simple and focused on core requirements.

## License

MIT

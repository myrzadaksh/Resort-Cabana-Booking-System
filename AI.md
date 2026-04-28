# AI-Assisted Development Workflow

## Overview
This solution was developed with the assistance of GitHub Copilot (Claude Haiku 4.5) to streamline the implementation while maintaining code quality and simplicity.

## Tools and Approach

### Initial Planning
- **Tool:** Copilot for understanding requirements
- **Prompt:** Asked to explain the requirements and suggest a simple tech stack
- **Result:** Confirmed Node.js/Express + Vanilla JS as a practical choice for this scale

### Architecture & Implementation
- **Tech Stack Decision:**
  - Backend: Express.js (lightweight, perfect for REST API)
  - Frontend: Vanilla HTML/CSS/JavaScript (no unnecessary frameworks)
  - In-memory state (as required, no database needed)

### Key Development Steps

#### 1. Backend Structure
- **Prompts Used:**
  - "Create Express API that parses ASCII map and validates against guest list"
  - "Implement in-memory cabana booking state"
- **Iterations:** 1 (straightforward implementation)
- **Key Features Implemented:**
  - CLI argument parsing for `--map` and `--bookings`
  - Map parsing and cabana position detection
  - Guest validation
  - Booking state management

#### 2. Frontend UI
- **Prompts Used:**
  - "Design clean HTML UI for resort map booking"
  - "Create CSS for visual distinction between available/booked cabanas"
- **Iterations:** 2 (refined modal styling and interaction feedback)
- **Key Features:**
  - Grid-based map rendering with clickable cabanas
  - Modal forms for booking
  - Confirmation screen
  - Real-time visual updates

#### 3. Testing
- **Prompts Used:**
  - "Write Jest tests for API endpoints"
  - "Test booking validation and double-booking prevention"
- **Iterations:** 1 (comprehensive test coverage)
- **Coverage:**
  - Guest validation (correct/incorrect credentials, case-insensitivity)
  - Cabana booking (success, errors, double-booking prevention)
  - API response structure

## Design Decisions & Rationale

### Why This Stack?
- **Express:** Industry standard, minimal overhead, great for REST APIs
- **Vanilla JS:** No build step needed, fast load time, easier to review
- **In-memory:** Meets requirements, simpler than database setup
- **Simple CSS:** No framework dependencies, smaller payload

### Trade-offs Made
1. **No Persistent Storage:** As per requirements, bookings are session-based (lost on server restart)
2. **Single-Page App:** No complex routing, all state managed on frontend + backend
3. **Basic Styling:** Clean and functional, focused on usability over design complexity
4. **No Real Auth:** Used room number + name validation as specified

### Architecture Simplicity
- Server parses files once on startup
- Guest lookup via simple object map
- Cabanas tracked by grid position (`row-col` format)
- Modal-based UI avoids complex routing

## Steps Taken

1. **Requirement Analysis** (with Copilot)
   - Clarified task scope and deliverables
   - Confirmed tech stack compatibility

2. **Backend Implementation** (with Copilot assistance)
   - Server setup with file parsing
   - API endpoints for map, guests, validation, and booking
   - Error handling and validation logic

3. **Frontend Implementation** (with Copilot guidance)
   - HTML structure with modals
   - CSS styling with visual feedback
   - JavaScript event handling and API calls

4. **Testing** (with Copilot)
   - Comprehensive unit tests
   - Edge case coverage (double-booking, invalid credentials)
   - API contract validation

5. **Documentation & Setup** (manual + Copilot verification)
   - README with run instructions
   - run.sh script for easy startup
   - Test execution documentation

## Total Implementation Time
Approximately 45-60 minutes of focused development with AI assistance.

## Key Prompts Summary
- "Create simple Express API for resort cabana booking system"
- "Parse ASCII map to find cabanas at specific grid positions"
- "Implement guest validation against JSON file"
- "Write Jest tests for booking logic and API endpoints"
- "Create clean, modal-based UI for bookings"

## Conclusion
Copilot was instrumental in:
- Generating boilerplate code quickly
- Ensuring consistent code style
- Catching potential issues (e.g., case-insensitivity in name matching)
- Creating comprehensive test coverage
- Structuring clear, maintainable code

The workflow prioritized clarity and simplicity over feature complexity, following the team's stated values.

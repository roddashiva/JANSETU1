# 🇮🇳 JanSetu — Smart Tourism Companion

Discover India beyond the usual tourist spots and build a trip that fits your interests, time, and budget.

JanSetu is a personalized trip-planning platform, **not** a flight/hotel booking site. It focuses on
hidden gems, day-wise itineraries, honest budget math, travel-mode comparison, live weather, and an
interactive map — built for a student full-stack project using entirely free / free-tier services.

---

## Deploy to Render

[Deploy JanSetu on Render](https://render.com/deploy?repo=https://github.com/roddashiva/JANSETU1)

Review the free web service and approve the Blueprint. Render generates a private JWT secret.
Express serves the React build and API at the same URL. Check `/api/health` and reload `/explore`.

**Demo storage is temporary.** Use dummy accounts until you set up MongoDB. Restarts, sleep and
redeploys can erase local users and trips. They do not migrate to MongoDB automatically.

For persistent storage, add the service's outbound IP ranges to your Atlas network access list.
Set `DATABASE_URL` in Render's Environment settings to an Atlas URI for the JanSetu database,
using a database user with read/write access to that database. Restart the service.
Startup inserts missing catalog IDs without replacing existing records.
If a configured database is unavailable, startup fails to avoid saving new data in temporary files.

For live weather set `WEATHER_API_KEY`. Password reset delivery requires an email provider.
Render free services block common SMTP ports, so use a supported alternative port with STARTTLS
or change the mailer to an HTTPS provider. Production never prints reset links.
Set `CLIENT_URL` only for a custom origin. Keep all credentials out of GitHub.

## 1. Project Structure

```
JANSETU/
├── backend/
│   ├── config/
│   │   ├── db.js                 # JSON-file "database" (zero-setup fallback)
│   │   └── mongoose.js           # Optional real MongoDB connection
│   ├── models/                   # Mongoose schemas: User, Trip, Destination, State, HiddenGem
│   ├── repositories/             # Data-access layer -- talks to MongoDB when connected, else the JSON files. Controllers never touch either directly.
│   ├── data/                     # Seed data: users, destinations, hiddenGems, states, trips
│   ├── controllers/              # auth, trip, destination, weather logic
│   ├── routes/                   # Express route definitions
│   ├── middleware/                # JWT auth + error handling
│   ├── utils/                    # budget calculator, travel-mode calculator, itinerary generator, geocoding, routing (OSRM), mailer (SMTP)
│   ├── seed.js                   # Loads data/*.json into MongoDB (only needed if using DATABASE_URL)
│   ├── .env.example
│   └── server.js                 # Express entry point
│
├── frontend/
│   ├── src/
│   │   ├── pages/                # Login, Signup, ForgotPassword, ResetPassword, Home, TripPlanner, TripResults, ExploreStates, HiddenGems, About
│   │   ├── components/           # Navbar, MapView, WeatherWidget, TravelModeCompare, BudgetSummary, Itinerary, DestinationCard
│   │   ├── context/AuthContext.jsx
│   │   ├── services/api.js       # Axios client (all backend calls go through here)
│   │   └── index.css
│   └── index.html
│
├── package.json                  # convenience scripts to install/run both halves
└── README.md
```

## 2. Technology Used

- **Frontend:** React 18 (Vite), React Router, Axios, Leaflet / react-leaflet
- **Backend:** Node.js, Express
- **Database:** Real MongoDB via Mongoose when `DATABASE_URL` is set, **automatically falling back to JSON files** (`backend/data/*.json`) when it isn't -- so the whole app still runs with zero setup. See "Database Setup" below.
- **Maps:** OpenStreetMap tiles + Leaflet, geocoding via OSM Nominatim (free, no key)
- **Routing:** Real road routes via OSRM's free public routing API (no key) -- with an automatic straight-line fallback if it's unreachable
- **Weather:** OpenWeatherMap free tier (needs a free API key — see below)
- **Email:** Real password-reset emails via SMTP (Nodemailer) -- logs the reset link to the console in development if SMTP isn't configured, so the flow still works locally without a mail account
- **Auth:** JWT + bcrypt password hashing (passwords are never stored in plain text)

## 3. Installation

Requires Node.js 18+.

```bash
# From the JANSETU/ root folder
cd backend
npm install
cd ../frontend
npm install
```

## 4. Environment Setup — where to put your API keys

1. In `backend/`, copy the example env file:
   ```bash
   cp .env.example .env
   ```
2. Open `backend/.env` and fill in what you need (see sections below for each one):
   - `JWT_SECRET` — always required. Any long random string (a command to generate one is in the file's comments).
   - `WEATHER_API_KEY` — a **free** key from https://openweathermap.org/api (sign up → API keys tab)
   - `DATABASE_URL` — optional, see "Database Setup"
   - `SMTP_*` — optional, see "Email Setup"
3. **Never commit `backend/.env`** — only `.env.example` (with no real secrets) should go in git. Add `.env` to `.gitignore`.

Without a weather key, every other feature still works — the Weather section will simply show
"Weather information is currently unavailable" instead of failing the whole app.

## 5. Database Setup (optional — works without it)

By default `DATABASE_URL` is blank and JanSetu stores everything in `backend/data/*.json`. This is
genuinely fine for a student demo: no install, no account, nothing to break.

To switch to real MongoDB:

1. Get a connection string — either a local install (`mongodb://localhost:27017/jansetu`) or a free
   [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster.
2. Set `DATABASE_URL` in `backend/.env` to that string.
3. Start the backend. It adds missing catalog entries automatically. To run this separately,
   use `npm run seed --prefix backend` from the project root.

Users and trips aren't seeded — they're created naturally as people sign up and plan trips, in whichever
store is active.

## 6. Email Setup (optional — works without it)

Forgot Password now sends a real email with a working reset link (`/reset-password?token=...`), valid for
30 minutes, using any SMTP provider. Easiest option for testing: a free [Mailtrap.io](https://mailtrap.io)
sandbox inbox — emails land there, never near a real inbox.

Set in `backend/.env`:
```
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=587
SMTP_USER=your_mailtrap_username
SMTP_PASS=your_mailtrap_password
MAIL_FROM="JanSetu <no-reply@jansetu.app>"
```

In local development, if these are left blank, JanSetu doesn't fail the request — it logs the reset link to the backend
console instead, so you can still test the full flow locally by copying that link.

## 7. Routing (real road routes, already on by default)

The Interactive Map and the Bus/Road travel-mode estimates now use **real road routing** via
[OSRM](https://project-osrm.org)'s free public demo server — no key, no setup. If that service is
unreachable (rate-limited, offline, or the route genuinely doesn't exist, e.g. across open water), JanSetu
automatically falls back to the straight-line estimate and labels it clearly as such — it never claims a
route is live when it isn't.

**Note for going to production:** the public OSRM demo server isn't meant for real traffic. Self-host OSRM
or swap in a paid provider (OpenRouteService, Mapbox Directions, Google Directions) by editing only
`backend/utils/routing.js` — nothing else needs to change.

## 8. Running the app

Open two terminals:

```bash
# Terminal 1 — backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd frontend
npm run dev
```

Visit **http://localhost:5173**. The frontend proxies `/api/*` requests to the backend automatically
(configured in `frontend/vite.config.js`), so no CORS setup is needed in development.

## 9. Application Flow

```
LOGIN / SIGN UP
      ↓
JANSETU HOME PAGE
      ↓
SMART TRIP PLANNER
      ↓
TRIP RESULTS
```

Trip Results page order: Trip Identity → Key Trip Overview → Weather → How to Reach (travel modes)
→ Interactive Map → Destination Discovery → Day-wise Itinerary → Final Budget Summary.

## 10. Testing

Try both provided test cases from the Smart Trip Planner (`/plan`), while logged in:

**Test Case 1**
- Start: Bhimavaram → Destination: Hampi
- 3 days, 2 travelers, ₹25,000–₹40,000, Interests: Culture, History

**Test Case 2**
- Start: Hyderabad → Destination: Araku Valley
- 3 days, 2 travelers, ₹20,000–₹35,000

Verify:
- Signup/login/logout work; refreshing the page keeps you logged in (JWT in localStorage)
- Trip planner accepts free-text locations (not just a fixed dropdown)
- Map shows start + destination markers and an estimated route line
- Weather loads for the destination (or shows a clear "unavailable" message without a key)
- Selecting a different travel mode re-computes the budget automatically
- Budget math holds: `costPerPerson × travelers = totalEstimatedCost`
- If a trip can't fit the max budget, you see the warning + suggestions (never a silently-inflated number)
- Itinerary has exactly as many days as requested
- Hidden Gems and Explore-by-State pages load and filter correctly
- Mobile layout (narrow viewport) remains usable
- Map draws a real road route (green solid line) when OSRM succeeds, or a clearly-labelled straight-line estimate (orange dashed) if it doesn't
- Forgot Password → check the backend console (or your SMTP inbox) for the reset link → open `/reset-password?token=...` → set a new password → log in with it

## 11. Extending the data

Add more destinations, hidden gems, or states by editing the JSON files in `backend/data/`.
Each destination needs `id`, `name`, `state`, `lat`/`lng`, and the descriptive fields already used
by the seeded entries (see `destinations.json` for the shape) — new entries are picked up automatically
the next time the backend restarts.

## 12. Known limitations (by design, for an honest student prototype)

- Train/flight travel costs and durations are still distance-based estimates (no free live train/flight API exists) — labelled "Estimated" wherever shown. Bus and road-travel now use the real OSRM road distance when available.
- The public OSRM routing server is a shared demo instance, not production infrastructure — swap `backend/utils/routing.js` for a self-hosted or paid provider before real deployment.
- The JSON-file store (used automatically when `DATABASE_URL` is unset) is fine for a demo/prototype but isn't safe for concurrent multi-user production traffic — set `DATABASE_URL` to switch to real MongoDB.
- Points of interest on the map (hotels, food, stations) are approximate placements around the destination centre, not precisely geocoded addresses.

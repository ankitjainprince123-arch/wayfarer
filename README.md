# WAYFARER — AI-Powered Smart Tourism Platform

**One Platform. Smarter Travel. Better Experiences.**

WAYFARER is a responsive smart tourism web platform built with **HTML5, CSS3, and Vanilla JavaScript**, featuring Supabase Email Authentication & PostgreSQL persistence, live OpenStreetMap Nominatim search, Open-Meteo weather forecasts, Leaflet.js + OSRM route maps, AI-assisted itinerary planning, smart taxi pooling (demonstration), traveller safety tools, local experiences, budget tracking, and live currency conversion.

## Project Structure

- `index.html` — Main landing page with all core sections
- `pages/` — Dedicated routes (`destinations.html`, `planner.html`, `taxi-pooling.html`, `experiences.html`, `auth.html`, `dashboard-traveller.html`, `dashboard-driver.html`)
- `css/` — `style.css`, `components.css`, `responsive.css`
- `js/` — Modular vanilla JS (`supabase-client.js`, `auth.js`, `app.js`, `search.js`, `weather.js`, `maps.js`, `destinations.js`, `itinerary.js`, `taxi-pooling.js`, `safety.js`, `experiences.js`, `budget-currency.js`, `dashboard.js`)
- `supabase-schema.sql` — PostgreSQL schema with Row Level Security (`RLS`) policies
- `.env.example` — Environment variables template

## Setup

1. Copy `.env.example` to `.env` and fill in your Supabase credentials (`.env` is gitignored).
2. Run `supabase-schema.sql` in your Supabase **SQL Editor**.
3. Serve the project with any static server, e.g.:
   ```bash
   python -m http.server 8095
   ```
   Open `http://127.0.0.1:8095/index.html`.

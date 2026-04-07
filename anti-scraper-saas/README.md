# NO-Scrape Protection Platform

A full-stack Node.js SaaS platform built with Express, better-sqlite3, and pure HTML/CSS/JS that helps protect websites from bot traffic, scrapers, headless browsers, and content thieves. 

## Technical Stack
- Vanilla HTML / CSS / JS
- Node.js & Express.js
- SQLite3 (via better-sqlite3)
- Chart.js for data visualization

## How it works

1. End-users create an account and access their personalized dashboard.
2. They embed `<script src="http://localhost:3000/protect.js" data-key="THEIR_API_KEY"></script>` into the `<head>` of their web applications.
3. The script monitors user behaviors and executes headless heuristics (webdriver visibility, missing `window.chrome`, honeypot interactions).
4. Detected infractions silently POST to the SaaS instance's collect endpoint (`/api/collect`).
5. Live updates populate the user dashboard using AJAX polling.

## Installation & Running

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Server**
   ```bash
   node server.js
   ```

## API Testing the script locally
1. Run the SaaS app at `http://localhost:3000`.
2. Navigate to `http://localhost:3000/register` to generate a new account and an API key. 
3. Open your Dashboard to retrieve your `<script>` embed.
4. Save an `index.html` file on your desktop and install the `<script>`.
5. Open your dummy file in a web browser. Simulate rate abuse by refreshing your page 25 times quickly.
6. Look at your dashboard to see your scraper event!

# StayMetric Trackers

Hotel and restaurant trackers built with React + Vite.

* **Hotel tracker** (`/hotel`): occupancy, ADR, RevPAR, daily data, booking pickup, forecast, budget vs actual, food cost, labor, housekeeping and profit (GOP, GOPPAR).
* **Restaurant tracker** (`/restaurant`): daily sales and forecast, recipe costing, menu profitability, inventory and purchasing, costs and budget.
* Excel, PDF and CSV reports for any month, CSV import for daily data, and JSON backup and restore.
* No backend and no database. All data is saved in the browser with `localStorage`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build locally
```

Requires Node.js 18 or newer.

## Project structure

All files sit in one flat folder, so nothing can be lost when uploading to GitHub.

```
package.json, vite.config.js, vercel.json, index.html, check-files.js
main.jsx, App.jsx            React entry and routes (/, /hotel, /restaurant)
Home.jsx                     Tracker chooser
HotelPage.jsx, RestaurantPage.jsx
TrackerHost.jsx              Mounts a tracker into the page and cleans up
hotel.js, hotel.css, hotel-markup.js                 Hotel tracker (CSS scoped to .sm-hotel)
restaurant.js, restaurant.css, restaurant-markup.js  Restaurant tracker (CSS scoped to .sm-restaurant)
smx.js, smx.css              Excel, PDF, CSV, backup and chart helpers
global.css, home.css         Global and home styles
```

The trackers keep their original design and logic. React handles routing and mounting.

## Data storage

| Tracker | localStorage key |
| --- | --- |
| Hotel | `staymetric-hotel-v2` |
| Restaurant | `staymetric-restaurant-v2` |

Data stays in the visitor's own browser. Clearing site data removes it, and it does not sync between devices.
Use "Download backup" inside each tracker to keep a copy.

## Deploy to Vercel

1. Push this project to GitHub (see below).
2. In Vercel choose **Add New > Project** and import the repository.
3. Framework Preset: **Vite**. Build command `npm run build`, output directory `dist`, Root Directory left empty.
4. Click **Deploy**. `vercel.json` makes direct links such as `/hotel` and `/restaurant` work on refresh.

Link your own landing page to `https://your-domain/hotel` and `https://your-domain/restaurant`.

## Upload to GitHub without the command line

1. Unzip the file (right click > Extract All) and open the folder. You should see `package.json`, `index.html`, `main.jsx` and the other files directly.
2. On the repository page choose **Add file > Upload files**, press Ctrl+A inside the folder, and drag everything in.
3. Wait until every file is listed, then **Commit changes**.
4. Check that `main.jsx` and `package.json` are visible on the repository's first page. Vercel redeploys by itself.

If a file is missing, the build stops with a message listing exactly which files are missing.

## Push to GitHub with git

```bash
git init
git add .
git commit -m "StayMetric trackers: React + Vite"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

// Runs before every build. Stops early with a clear message if a file was not uploaded.
import { existsSync } from 'node:fs';

const required = [
  'index.html', 'vite.config.js', 'vercel.json',
  'main.jsx', 'App.jsx', 'Home.jsx', 'TrackerHost.jsx', 'HotelPage.jsx', 'RestaurantPage.jsx',
  'hotel.js', 'hotel.css', 'hotel-markup.js',
  'restaurant.js', 'restaurant.css', 'restaurant-markup.js',
  'smx.js', 'smx.css', 'global.css', 'home.css',
];
const missing = required.filter((f) => !existsSync(new URL('./' + f, import.meta.url)));

if (missing.length) {
  console.error('\nMISSING FILES next to package.json:\n  ' + missing.join('\n  '));
  console.error('\nUpload ALL files from the ZIP to the repository root (the same level as package.json), then redeploy.\n');
  process.exit(1);
}
console.log('All ' + required.length + ' project files found.');

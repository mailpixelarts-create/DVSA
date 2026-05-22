// server.js - Express server for DVSA site migration
require('dotenv').config();
const express = require('express');
const path = require('path');
const ejs = require('ejs');
const fs = require('fs');
const compression = require('compression');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable gzip compression for assets
app.use(compression());

// Serve static assets from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Set view engine to EJS and views directory
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Pre-render all page partials into a PAGES object for client-side routing

const pages = {};
const pageNames = [
  'home', 'about', 'shop', 'events', 'diksha', 'books', 'courses', 'sadhana'
];
pageNames.forEach(name => {
  const filePath = path.join(__dirname, 'views', 'pages', `${name}.ejs`);
  const template = fs.readFileSync(filePath, 'utf-8');
  pages[name] = ejs.render(template, {}, { filename: filePath });
});

// Helper to render the main layout with the requested page
function renderLayout(req, res, page) {
  res.render('layout', {
    page: page,
    pages: pages,
    // Pass any additional data needed by layout (e.g., env vars)
  });
}

// Root route – home page
app.get('/', (req, res) => {
  renderLayout(req, res, 'home');
});

// Dynamic routes for each page (e.g., /about, /shop, etc.)
app.get('/:page', (req, res) => {
  const { page } = req.params;
  if (pageNames.includes(page)) {
    renderLayout(req, res, page);
  } else {
    // Fallback to 404 – render layout with a simple not‑found message
    res.status(404).render('layout', {
      page: 'home',
      pages: { ...pages, notfound: '<h1>404 – Page Not Found</h1>' },
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

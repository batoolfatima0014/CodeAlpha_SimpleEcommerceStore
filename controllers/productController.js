const db = require('../config/db');

// Get all products (with optional category filter)
exports.getAll = (req, res) => {
  const { category, search } = req.query;
  let query = 'SELECT * FROM products WHERE 1=1';
  let params = [];

  if (category) { query += ' AND category = ?'; params.push(category); }
  if (search)   { query += ' AND name LIKE ?'; params.push(`%${search}%`); }

  db.query(query, params, (err, results) => {
    if (err) return res.json({ success: false, message: err.message });
    res.json({ success: true, products: results });
  });
};

// Get single product
exports.getOne = (req, res) => {
  db.query('SELECT * FROM products WHERE id = ?', [req.params.id], (err, results) => {
    if (err || results.length === 0)
      return res.json({ success: false, message: 'Product not found' });
    res.json({ success: true, product: results[0] });
  });
};

// Get all categories
exports.getCategories = (req, res) => {
  db.query('SELECT DISTINCT category FROM products', (err, results) => {
    if (err) return res.json({ success: false });
    res.json({ success: true, categories: results.map(r => r.category) });
  });
};
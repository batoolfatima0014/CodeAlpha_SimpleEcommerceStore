const db = require('../config/db');
const bcrypt = require('bcryptjs');

// Register
exports.register = (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.json({ success: false, message: 'All fields required' });

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (results.length > 0)
      return res.json({ success: false, message: 'Email already exists' });

    const hashed = bcrypt.hashSync(password, 10);
    db.query('INSERT INTO users (name, email, password) VALUES (?,?,?)',
      [name, email, hashed], (err, result) => {
        if (err) return res.json({ success: false, message: 'Registration failed' });
        req.session.user = { id: result.insertId, name, email };
        res.json({ success: true, message: 'Registered successfully!' });
      });
  });
};

// Login
exports.login = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.json({ success: false, message: 'All fields required' });

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (results.length === 0)
      return res.json({ success: false, message: 'User not found' });

    const user = results[0];
    if (!bcrypt.compareSync(password, user.password))
      return res.json({ success: false, message: 'Wrong password' });

    req.session.user = { id: user.id, name: user.name, email: user.email };
    res.json({ success: true, message: 'Login successful!', user: req.session.user });
  });
};

// Logout
exports.logout = (req, res) => {
  req.session.destroy();
  res.json({ success: true });
};

// Get current user
exports.getUser = (req, res) => {
  if (req.session.user) res.json({ success: true, user: req.session.user });
  else res.json({ success: false });
};
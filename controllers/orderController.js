const db = require('../config/db');

// Place Order
exports.placeOrder = (req, res) => {
  if (!req.session.user)
    return res.json({ success: false, message: 'Please login first' });

  const { items, address } = req.body;
  if (!items || items.length === 0 || !address)
    return res.json({ success: false, message: 'Cart or address missing' });

  const total = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const userId = req.session.user.id;

  db.query('INSERT INTO orders (user_id, total_amount, address) VALUES (?,?,?)',
    [userId, total.toFixed(2), address], (err, result) => {
      if (err) return res.json({ success: false, message: 'Order failed' });

      const orderId = result.insertId;
      const itemValues = items.map(i => [orderId, i.id, i.quantity, i.price]);

      db.query('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?',
        [itemValues], (err2) => {
          if (err2) return res.json({ success: false, message: 'Order items failed' });

          // Update stock
          items.forEach(i => {
            db.query('UPDATE products SET stock = stock - ? WHERE id = ?', [i.quantity, i.id]);
          });

          res.json({ success: true, message: 'Order placed!', orderId });
        });
    });
};

// Get user orders
exports.getOrders = (req, res) => {
  if (!req.session.user)
    return res.json({ success: false, message: 'Please login first' });

  const query = `
    SELECT o.id, o.total_amount, o.status, o.address, o.created_at,
           GROUP_CONCAT(p.name SEPARATOR ', ') AS products
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    WHERE o.user_id = ?
    GROUP BY o.id
    ORDER BY o.created_at DESC`;

  db.query(query, [req.session.user.id], (err, results) => {
    if (err) return res.json({ success: false, message: err.message });
    res.json({ success: true, orders: results });
  });
};
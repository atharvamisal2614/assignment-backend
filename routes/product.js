// const express = require('express');
// const router = express.Router();
// const db = require('../db');
// const multer = require('multer');
// const jwt = require('jsonwebtoken');
// const path = require('path');

// // Multer setup
// const storage = multer.diskStorage({
//   destination: 'uploads/',
//   filename: (_, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
// });
// const upload = multer({ storage });




// // Get all products
// router.get('/', async (req, res) => {
//   try {
//     const [rows] = await db.execute('SELECT * FROM products');
//     res.json(rows); // Make sure you're sending `rows` directly
//   } catch (err) {
//     console.error('Error fetching products:', err);
//     res.status(500).json({ error: err.message });
//   }
// });

// module.exports = router;



// // Auth middleware
// function authMiddleware(req, res, next) {
//   const token = req.headers.authorization;
//   if (!token) return res.status(403).json({ error: 'No token' });

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.userId = decoded.userId;
//     next();
//   } catch {
//     res.status(401).json({ error: 'Invalid token' });
//   }
// }

// // Add product
// router.post('/add', authMiddleware, upload.single('image'), async (req, res) => {
//   const { category, subcategory, name, price } = req.body;
//   const image = req.file?.filename;
//   try {
//     await db.execute(
//       'INSERT INTO products (category, subcategory, name, price, image, user_id) VALUES (?, ?, ?, ?, ?, ?)',
//       [category, subcategory, name, price, image, req.userId]
//     );
//     res.json({ success: true });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // Get products
// router.get('/', authMiddleware, async (req, res) => {
//   const [products] = await db.execute('SELECT * FROM products WHERE user_id = ?', [req.userId]);
//   res.json(products);
// });

// // Delete product
// router.delete('/:id', authMiddleware, async (req, res) => {
//   await db.execute('DELETE FROM products WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
//   res.json({ success: true });
// });

// // Update product
// router.put('/:id', authMiddleware, async (req, res) => {
//   const { category, subcategory, name, price } = req.body;
//   await db.execute(
//     'UPDATE products SET category = ?, subcategory = ?, name = ?, price = ? WHERE id = ? AND user_id = ?',
//     [category, subcategory, name, price, req.params.id, req.userId]
//   );
//   res.json({ success: true });
// });

// module.exports = router;





const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const path = require('path');

// Multer setup
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (_, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Auth middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(403).json({ error: 'No token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Get all products
router.get('/', authMiddleware, async (req, res) => {
  const [products] = await db.execute('SELECT * FROM products WHERE user_id = ?', [req.userId]);
  res.json(products);
});

// Add product
router.post('/add', authMiddleware, upload.single('image'), async (req, res) => {
  const { category, subcategory, name, price } = req.body;
  const image = req.file?.filename;
  try {
    await db.execute(
      'INSERT INTO products (category, subcategory, name, price, image, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      [category, subcategory, name, price, image, req.userId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete product
router.delete('/:id', authMiddleware, async (req, res) => {
  await db.execute('DELETE FROM products WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  res.json({ success: true });
});

// Update product
router.put('/:id', authMiddleware, upload.single('image'), async (req, res) => {
  const { category, subcategory, name, price } = req.body;
  let query, values;

  if (req.file) {
    const image = req.file.filename;
    query = 'UPDATE products SET category = ?, subcategory = ?, name = ?, price = ?, image = ? WHERE id = ? AND user_id = ?';
    values = [category, subcategory, name, price, image, req.params.id, req.userId];
  } else {
    query = 'UPDATE products SET category = ?, subcategory = ?, name = ?, price = ? WHERE id = ? AND user_id = ?';
    values = [category, subcategory, name, price, req.params.id, req.userId];
  }

  await db.execute(query, values);
  res.json({ success: true });
});

module.exports = router;

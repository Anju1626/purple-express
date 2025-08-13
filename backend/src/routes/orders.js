const express = require('express');
const router = express.Router();

// @route   GET /api/orders
// @desc    Get all orders
// @access  Private
router.get('/', (req, res) => {
  res.json({ message: 'Get all orders - to be implemented' });
});

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post('/', (req, res) => {
  res.json({ message: 'Create order - to be implemented' });
});

// @route   PUT /api/orders/:id
// @desc    Update an order
// @access  Private
router.put('/:id', (req, res) => {
  res.json({ message: 'Update order - to be implemented' });
});

// @route   DELETE /api/orders/:id
// @desc    Delete an order
// @access  Private
router.delete('/:id', (req, res) => {
  res.json({ message: 'Delete order - to be implemented' });
});

module.exports = router;

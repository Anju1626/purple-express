const express = require('express');
const router = express.Router();

// @route   GET /api/routes
// @desc    Get all routes
// @access  Private
router.get('/', (req, res) => {
  res.json({ message: 'Get all routes - to be implemented' });
});

// @route   POST /api/routes
// @desc    Create a new route
// @access  Private
router.post('/', (req, res) => {
  res.json({ message: 'Create route - to be implemented' });
});

// @route   PUT /api/routes/:id
// @desc    Update a route
// @access  Private
router.put('/:id', (req, res) => {
  res.json({ message: 'Update route - to be implemented' });
});

// @route   DELETE /api/routes/:id
// @desc    Delete a route
// @access  Private
router.delete('/:id', (req, res) => {
  res.json({ message: 'Delete route - to be implemented' });
});

module.exports = router;

const express = require('express');
const router = express.Router();

// @route   GET /api/drivers
// @desc    Get all drivers
// @access  Private
router.get('/', (req, res) => {
  res.json({ message: 'Get all drivers - to be implemented' });
});

// @route   POST /api/drivers
// @desc    Create a new driver
// @access  Private
router.post('/', (req, res) => {
  res.json({ message: 'Create driver - to be implemented' });
});

// @route   PUT /api/drivers/:id
// @desc    Update a driver
// @access  Private
router.put('/:id', (req, res) => {
  res.json({ message: 'Update driver - to be implemented' });
});

// @route   DELETE /api/drivers/:id
// @desc    Delete a driver
// @access  Private
router.delete('/:id', (req, res) => {
  res.json({ message: 'Delete driver - to be implemented' });
});

module.exports = router;

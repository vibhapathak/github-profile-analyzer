const express = require('express');
const router  = express.Router();
const {
  analyzeProfile,
  getAllProfiles,
  getProfile,
  deleteProfile,
} = require('../controllers/profileController');

// Analyze (or re-analyze) a GitHub user — upserts to DB
router.post('/analyze/:username', analyzeProfile);

// List all stored profiles (paginated)
router.get('/', getAllProfiles);

// Get a single stored profile by username
router.get('/:username', getProfile);

// Delete a stored profile
router.delete('/:username', deleteProfile);

module.exports = router;
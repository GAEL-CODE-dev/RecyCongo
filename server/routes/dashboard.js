const { Router } = require('express');
const { protect } = require('../middleware/auth');
const { getStats } = require('../controllers/dashboardController');

const router = Router();

router.get('/stats', protect, getStats);

module.exports = router;

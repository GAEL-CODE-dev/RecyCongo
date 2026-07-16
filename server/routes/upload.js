const { Router } = require('express');
const { protect } = require('../middleware/auth');
const { uploadFile } = require('../controllers/uploadController');

const router = Router();

router.post('/', protect, uploadFile);

module.exports = router;

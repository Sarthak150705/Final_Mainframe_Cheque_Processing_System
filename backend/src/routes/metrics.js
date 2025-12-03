const { Router } = require('express');
const { summary, recent } = require('../controllers/metricsController.js');
const { requireAuth } = require('../middleware/auth.js');

const router = Router();

router.get('/summary', summary);
router.get('/recent', recent);

module.exports = router;



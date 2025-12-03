// import { Router } from 'express';
// import { generate, download } from '../controllers/reportsController.js';
// import { requireAuth } from '../middleware/auth.js';

// const router = Router();

// router.post('/', requireAuth, generate);
// router.get('/download', requireAuth, download);

// export default router;




const { Router } = require('express');
const { generate, download } = require('../controllers/reportsController.js');
const { requireAuth } = require('../middleware/auth.js');

const router = Router();

// router.post('/', requireAuth, generate);
// router.get('/download', requireAuth, download);

router.post('/',  generate);
router.get('/download', download);

module.exports = router;
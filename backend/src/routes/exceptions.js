// import { Router } from 'express';
// import { listExceptions, resolve } from '../controllers/exceptionsController.js';
// import { requireAuth } from '../middleware/auth.js';

// const router = Router();

// router.get('/', requireAuth, listExceptions);
// router.post('/resolve/:id', requireAuth, resolve);

// export default router;





const { Router } = require('express');
const { listExceptions, resolve } = require('../controllers/exceptionsController.js');
const { requireAuth } = require('../middleware/auth.js');

const router = Router();

// router.get('/', requireAuth, listExceptions);
// router.post('/resolve/:id', requireAuth, resolve);

router.get('/',  listExceptions);
router.post('/resolve/:id',  resolve);


module.exports = router;






// import { Router } from 'express';
// import { getStatus } from '../controllers/accountController.js';
// import { requireAuth } from '../middleware/auth.js';

// const router = Router();

// router.get('/status/:accountNo', requireAuth, getStatus);

// export default router;



const { Router } = require('express');
const { getStatus, getAccounts } = require('../controllers/accountController.js');
const { requireAuth } = require('../middleware/auth.js');

const router = Router();

// router.get('/status/:accountNo', requireAuth, getStatus);
router.get('/status/:accountNo', getStatus);

router.get('/', getAccounts)
module.exports = router;


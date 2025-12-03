const { Router } = require('express');
const { getAccounts } = require('../controllers/accountsController.js');
const { requireAuth } = require('../middleware/auth.js');

const router = Router();

// router.get('/', requireAuth, getAccounts);
router.get('/', getAccounts);


module.exports = router;
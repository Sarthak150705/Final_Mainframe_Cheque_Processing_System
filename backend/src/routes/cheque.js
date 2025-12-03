const { Router } = require('express');
const { validateCheque , issueCheque, submitEntry } = require('../controllers/chequeController.js');
const { requireAuth } = require('../middleware/auth.js');

const router = Router();

// router.post('/validate', requireAuth, validateCheque);
router.post('/validate',  validateCheque);
router.post('/issue', issueCheque);
router.post('/entry', submitEntry);

module.exports = router;

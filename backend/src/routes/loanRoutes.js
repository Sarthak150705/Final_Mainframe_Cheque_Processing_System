// // backend/routes/loanRoutes.js
// const express = require('express');
// const router = express.Router();
// const LoanController = require('../controllers/loanController');
// // const { authenticate } = require('../middleware/auth');

// // All routes require authentication
// // router.use(authenticate);

// router.get('/account/:accountNo', LoanController.getAccountLoans);
// router.get('/report', LoanController.generateLoanReport);

// module.exports = router;


// backend/routes/loanRoutes.js
const express = require('express');
const router = express.Router();
const LoanController = require('../controllers/loanController');
// const { authenticate } = require('../middleware/auth');

// All routes require authentication
// router.use(authenticate);

router.get('/account/:accountNo', LoanController.getAccountLoans);
router.get('/saving-account/:accountNo', LoanController.checkSavingAccountLoans);
router.get('/report', LoanController.generateLoanReport);

module.exports = router;
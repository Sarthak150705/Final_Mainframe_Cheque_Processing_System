// backend/routes/chequeRequestRoutes.js
const express = require('express');
const router = express.Router();
const ChequeRequestController = require('../controllers/chequeRequestController');
// const { authenticate } = require('../middleware/auth');

// All routes require authentication
// router.use(authenticate);

// Cheque request routes
router.post('/request', ChequeRequestController.createChequeRequest);
router.get('/requests', ChequeRequestController.getChequeRequests);
router.put('/requests/:id/status', ChequeRequestController.updateChequeStatus);
router.get('/dashboard/stats', ChequeRequestController.getDashboardStats);
router.get('/accounts', ChequeRequestController.getAccounts);
router.get('/validate/:chequeNo', ChequeRequestController.validateCheque);

module.exports = router;
// backend/controllers/chequeRequestController.js
const ChequeRequestModel = require('../models/chequeRequestModel');

class ChequeRequestController {
  static async createChequeRequest(req, res) {
    console.log("Received cheque request data:", req.body);
    try {
         console.log("Received cheque request data:", req.body);
      const { accountNo, chequeNo, amount, customerName } = req.body;
      console.log("Received cheque request data:", req.body);
      if (!accountNo || !chequeNo || !amount || !customerName) {
        return res.status(400).json({ 
          success: false, 
          message: 'All fields are required' 
        });
      }
      console.log("Creating cheque request for chequeNo:", chequeNo);

      // Check if cheque number already exists
      const existingCheque = await ChequeRequestModel.getByChequeNumber(chequeNo);
      if (existingCheque) {
        return res.status(400).json({
          success: false,
          message: 'Cheque number already exists'
        });
      }

      const chequeData = {
        accountNo,
        chequeNo,
        amount: parseFloat(amount),
        customerName,
        // requestedBy: req.user.id
      };

      await ChequeRequestModel.create(chequeData);
      
      res.json({
        success: true,
        message: 'Cheque request submitted successfully'
      });
      
    } catch (error) {
      console.error('Create cheque request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit cheque request'
      });
    }
  }

  static async getChequeRequests(req, res) {
    try {
      let requests;
      console.log("Requested Here");
      
      if (req.user.role === 'Admin') {
        requests = await ChequeRequestModel.getAll();
      } else {
        requests = await ChequeRequestModel.getByUserId(req.user.id);
      }
      
      res.json({
        success: true,
        data: requests
      });
      
    } catch (error) {
      console.error('Get cheque requests error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch cheque requests'
      });
    }
  }

  static async updateChequeStatus(req, res) {
    try {
        console.log("Updating cheque status:", req.params.id, req.body);
      const { id } = req.params;
      const { status, notes } = req.body;

      if (req.user.role !== 'Admin') {
        return res.status(403).json({
          success: false,
          message: 'Admin access required'
        });
      }

      await ChequeRequestModel.updateStatus(id, status, req.user.id, notes);
      
      res.json({
        success: true,
        message: 'Cheque status updated successfully'
      });
      
    } catch (error) {
      console.error('Update cheque status error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update cheque status'
      });
    }
  }

  static async getDashboardStats(req, res) {
    try {
        console.log("Fetching dashboard stats");
      if (req.user.role !== 'Admin') {
        return res.status(403).json({
          success: false,
          message: 'Admin access required'
        });
      }

      const stats = await ChequeRequestModel.getDashboardStats();
      const recentRequests = await ChequeRequestModel.getAll();
      
      res.json({
        success: true,
        data: {
          stats,
          recentRequests: recentRequests.slice(0, 5) // Last 5 requests
        }
      });
      
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard stats'
      });
    }
  }

  static async getAccounts(req, res) {
    console.log("Fetching accounts for cheque requests");
    try {
        console.log("Fetching accounts for cheque requests");
      const accounts = await ChequeRequestModel.getAccounts();
      
      res.json({
        success: true,
        data: accounts
      });
      
    } catch (error) {
      console.error('Get accounts error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch accounts'
      });
    }
  }

  static async validateCheque(req, res) {
    try {
      const { chequeNo } = req.params;
      
      const chequeData = await ChequeRequestModel.getByChequeNumber(chequeNo);
      
      if (!chequeData) {
        return res.status(404).json({
          success: false,
          message: 'Cheque not found'
        });
      }
      
      res.json({
        success: true,
        data: chequeData
      });
      
    } catch (error) {
      console.error('Validate cheque error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to validate cheque'
      });
    }
  }
}

module.exports = ChequeRequestController;
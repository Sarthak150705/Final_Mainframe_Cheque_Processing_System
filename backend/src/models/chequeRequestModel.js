// backend/models/chequeRequestModel.js
const { getConnection } = require('../config/db2.js');

class ChequeRequestModel {
  static async create(chequeData) {
    const conn = await getConnection();
    console.log("inside the model creation before try")
    try {
      const { accountNo, chequeNo, amount, customerName } = chequeData;
      console.log("Inside the model creation:")
      const result = await conn.query(
        `INSERT INTO CHEQUE_REQUESTS 
        (ACCOUNT_NO, CHEQUE_NO, AMOUNT, CUSTOMER_NAME) 
        VALUES (?, ?,  ?, ?)`,
        [accountNo, chequeNo, amount, customerName, ]
      );
      
      return result;
    } finally {
      try { await conn.close(); } catch {}
    }
  }

  static async getAll() {
    const conn = await getConnection();
    try {
      const result = await conn.query(`
        SELECT cr.*, u1.USERNAME as REQUESTED_BY_NAME, u2.USERNAME as REVIEWED_BY_NAME
        FROM CHEQUE_REQUESTS cr
        LEFT JOIN USERS u1 ON cr.REQUESTED_BY = u1.ID
        LEFT JOIN USERS u2 ON cr.REVIEWED_BY = u2.ID
        ORDER BY cr.REQUEST_DATE DESC
      `);
      
      return result;
    } finally {
      try { await conn.close(); } catch {}
    }
  }

  static async getByUserId(userId) {
    const conn = await getConnection();
    try {
      const result = await conn.query(
        `SELECT cr.*, u1.USERNAME as REQUESTED_BY_NAME 
         FROM CHEQUE_REQUESTS cr
         LEFT JOIN USERS u1 ON cr.REQUESTED_BY = u1.ID
         WHERE cr.REQUESTED_BY = ?
         ORDER BY cr.REQUEST_DATE DESC`,
        [userId]
      );
      
      return result;
    } finally {
      try { await conn.close(); } catch {}
    }
  }

  static async updateStatus(id, status, reviewedBy, notes = '') {
    const conn = await getConnection();
    try {
      const result = await conn.query(
        `UPDATE CHEQUE_REQUESTS 
         SET STATUS = ?, NOTES = ?, REVIEWED_BY = ?, REVIEW_DATE = CURRENT TIMESTAMP 
         WHERE ID = ?`,
        [status, notes, reviewedBy, id]
      );
      
      return result;
    } finally {
      try { await conn.close(); } catch {}
    }
  }

  static async getDashboardStats() {
    const conn = await getConnection();
    try {
      const result = await conn.query(`
        SELECT 
          COUNT(*) as TOTAL_REQUESTS,
          SUM(CASE WHEN STATUS = 'pending' THEN 1 ELSE 0 END) as PENDING,
          SUM(CASE WHEN STATUS = 'cleared' THEN 1 ELSE 0 END) as CLEARED,
          SUM(CASE WHEN STATUS = 'rejected' THEN 1 ELSE 0 END) as REJECTED,
          SUM(CASE WHEN STATUS = 'bounced' THEN 1 ELSE 0 END) as BOUNCED,
          SUM(CASE WHEN STATUS = 'cleared' THEN AMOUNT ELSE 0 END) as CLEARED_AMOUNT,
          SUM(AMOUNT) as TOTAL_AMOUNT
        FROM CHEQUE_REQUESTS
      `);
      
      return result[0];
    } finally {
      try { await conn.close(); } catch {}
    }
  }

  static async getByChequeNumber(chequeNo) {
    const conn = await getConnection();
    try {
      const result = await conn.query(
        `SELECT cr.*, a.HOLDER_NAME as ACCOUNT_HOLDER_NAME 
         FROM CHEQUE_REQUESTS cr
         LEFT JOIN ACCOUNTS a ON cr.ACCOUNT_NO = a.ACCOUNT_NO
         WHERE cr.CHEQUE_NO = ?`,
        [chequeNo]
      );
      
      return result[0];
    } finally {
      try { await conn.close(); } catch {}
    }
  }

  static async getAccounts() {
    const conn = await getConnection();
    try {
      const result = await conn.query(`
        SELECT ACCOUNT_NO, HOLDER_NAME, STATUS, CURRENT_BALANCE 
        FROM ACCOUNTS 
        ORDER BY ACCOUNT_NO
      `);
      
      return result;
    } finally {
      try { await conn.close(); } catch {}
    }
  }
}

module.exports = ChequeRequestModel;
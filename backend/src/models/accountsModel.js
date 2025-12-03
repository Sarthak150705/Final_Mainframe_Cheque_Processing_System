const { getConnection } = require('../config/db2.js');

async function getAllAccounts() {
  const conn = await getConnection();
  try {
    const sql = 'SELECT ACCOUNT_NO, HOLDER_NAME, STATUS FROM ACCOUNTS ORDER BY ACCOUNT_NO';
    
    return new Promise((resolve, reject) => {
      conn.query(sql, (err, rows) => {
        if (err) {
          console.error('Query Error:', err);
          reject(err);
          return;
        }
        
        const result = rows.map((r) => ({
          accountNo: String(r.ACCOUNT_NO),
          holderName: String(r.HOLDER_NAME),
          status: String(r.STATUS || 'OPEN'),
        }));
        
        resolve(result);
      });
    });
  } finally {
    try { 
      conn.close((err) => {
        if (err) console.error('Error closing connection:', err);
      });
    } catch (closeErr) {
      console.error('Close error:', closeErr);
    }
  }
}

async function getAccountStatusByNo(accountNo) {
  const conn = await getConnection();
  try {
    const sql = 'SELECT STATUS FROM ACCOUNTS WHERE ACCOUNT_NO = ? FETCH FIRST 1 ROWS ONLY';
    
    return new Promise((resolve, reject) => {
      conn.query(sql, [accountNo], (err, rows) => {
        if (err) {
          console.error('Query Error:', err);
          reject(err);
          return;
        }
        
        if (!rows || rows.length === 0) {
          resolve(null);
          return;
        }
        
        resolve(String(rows[0].STATUS || 'OPEN'));
      });
    });
  } finally {
    try { 
      conn.close((err) => {
        if (err) console.error('Error closing connection:', err);
      });
    } catch (closeErr) {
      console.error('Close error:', closeErr);
    }
  }
}

module.exports = {
  getAllAccounts,
  getAccountStatusByNo
};
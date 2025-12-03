const { getConnection } = require('../config/db2.js');

async function getAccountStatusByNo(accountNo) {
  const conn = await getConnection();
  try {
    const sql = 'SELECT ACCOUNT_NO, STATUS, HOLDER_NAME FROM ACCOUNTS WHERE ACCOUNT_NO = ? FETCH FIRST 1 ROWS ONLY';
    const rows = await conn.query(sql, [accountNo]);
    if (rows.length === 0) return null;
    const row = rows[0];
    return {
      accountNo: String(row.ACCOUNT_NO),
      status: String(row.STATUS),
      holderName: String(row.HOLDER_NAME),
    };
  } catch (error) {
    console.error('Error fetching account status:', error);
    throw error;
  } finally {
    try { 
      if (conn) conn.closeSync?.(); 
    } catch (closeError) {
      console.error('Error closing connection:', closeError);
    }
  }
}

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

module.exports = {
  getAccountStatusByNo,
  getAllAccounts
};

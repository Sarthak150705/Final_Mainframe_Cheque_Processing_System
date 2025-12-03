const { getConnection } = require('../config/db2.js');

async function validateChequeByNumber(chequeNo) {
  const conn = await getConnection();
  try {
    const sql = `
      SELECT c.CHEQUE_NO, c.ACCOUNT_NO, c.ISSUE_DATE, a.HOLDER_NAME, a.STATUS AS ACCOUNT_STATUS
      FROM CHEQUES c
      LEFT JOIN ACCOUNTS a ON a.ACCOUNT_NO = c.ACCOUNT_NO
      WHERE c.CHEQUE_NO = ?
      FETCH FIRST 1 ROWS ONLY
    `;
    const rows = await conn.query(sql, [chequeNo]);
    console.log(rows);
    console.log("Called backend here in validateChequeByNumber");
    
    if (rows.length === 0) {
      return {
        chequeNo: chequeNo,
        accountNo: 'N/A',
        status: 'Invalid',
        holderName: 'N/A',
        issueDate: 'N/A',
        message: 'Cheque number not found in the database. Please verify the cheque number.',
      };
    }

    const row = rows[0];
    const accountStatus = String(row.ACCOUNT_STATUS || 'OPEN');
    let status = 'Valid';
    let message = 'Cheque is valid and account is active';

    if (!row.ACCOUNT_NO) {
      status = 'Invalid';
      message = 'Cheque found but associated account information is missing.';
    }
    else if (accountStatus.toUpperCase() === 'CLOSED') {
      status = 'Account Closed';
      message = 'Cheque is valid but the associated account is closed.';
    }

    return {
      chequeNo: String(row.CHEQUE_NO),
      accountNo: String(row.ACCOUNT_NO),
      status,
      holderName: String(row.HOLDER_NAME || 'N/A'),
      issueDate: row.ISSUE_DATE ? new Date(row.ISSUE_DATE).toISOString().slice(0, 10) : 'N/A',
      message,
    };
  } catch (error) {
    console.error('Error validating cheque:', error);
    throw error;
  } finally {
    try {
      if (conn) conn.closeSync?.();
    } catch (closeError) {
      console.error('Error closing connection:', closeError);
    }
  }
}

async function issueChequeBook(accountNo, startChequeNo, numberOfPages) {
  const conn = await getConnection();
  try {
    const accountSql = 'SELECT ACCOUNT_NO, STATUS FROM ACCOUNTS WHERE ACCOUNT_NO = ?';
    const accountRows = await conn.query(accountSql, [accountNo]);
    
    if (accountRows.length === 0) {
      throw new Error('Account not found');
    }
    
    if (accountRows[0].STATUS !== 'OPEN') {
      throw new Error('Account is not active');
    }

    const last6Account = accountNo.slice(-6).padStart(6, '0');
    const micrCode = '123456789';
    const transactionId = '01';
    
    const issuedCheques = [];
    const startNum = parseInt(startChequeNo);
    
    for (let i = 0; i < numberOfPages; i++) {
      const currentChequeNum = (startNum + i).toString().padStart(6, '0');
      const fullChequeNo = currentChequeNum + micrCode + last6Account + transactionId;
      
      const existingSql = 'SELECT CHEQUE_NO FROM CHEQUES WHERE CHEQUE_NO = ?';
      const existingRows = await conn.query(existingSql, [fullChequeNo]);
      
      if (existingRows.length > 0) {
        throw new Error(`Cheque number ${fullChequeNo} already exists`);
      }
      
      const insertSql = 'INSERT INTO CHEQUES (CHEQUE_NO, ACCOUNT_NO, ISSUE_DATE) VALUES (?, ?, CURRENT DATE)';
      await conn.query(insertSql, [fullChequeNo, accountNo]);
      
      issuedCheques.push({
        chequeNo: fullChequeNo,
        sequence: currentChequeNum
      });
    }
    
    return issuedCheques;
  } catch (error) {
    console.error('Error issuing cheque book:', error);
    throw error;
  } finally {
    try { 
      if (conn) conn.closeSync?.(); 
    } catch (closeError) {
      console.error('Error closing connection:', closeError);
    }
  }
}

module.exports = {
  validateChequeByNumber,
  issueChequeBook
};

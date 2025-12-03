const { getConnection } = require('../config/db2.js');

async function createChequeEntry({ chequeNo, accountNo, entryType, status, amount, createdBy }) {
  const conn = await getConnection();
  try {
    const sql = `
      INSERT INTO CHEQUE_ENTRIES (CHEQUE_NO, ACCOUNT_NO, ENTRY_TYPE, STATUS, AMOUNT, CREATED_BY)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await conn.query(sql, [chequeNo, accountNo || null, entryType, status || null, amount || null, createdBy || null]);
    return { success: true };
  } catch (error) {
    console.error('Error creating cheque entry:', error);
    throw error;
  } finally {
    try { if (conn) conn.closeSync?.(); } catch {}
  }
}

async function logValidationEvent({ chequeNo, accountNo, status, createdBy }) {
  return createChequeEntry({
    chequeNo,
    accountNo,
    entryType: 'VALIDATION',
    status,
    amount: null,
    createdBy,
  });
}

async function getMetricsSummary() {
  const conn = await getConnection();
  try {
    const totalSql = `SELECT COUNT(*) AS CNT FROM CHEQUE_ENTRIES`;
    const bouncedSql = `SELECT COUNT(*) AS CNT FROM CHEQUE_ENTRIES WHERE UPPER(STATUS) = 'BOUNCED'`;
    const clearedSql = `SELECT COUNT(*) AS CNT FROM CHEQUE_ENTRIES WHERE UPPER(STATUS) IN ('CLEARED','VALID')`;
    const submissionsSql = `SELECT COUNT(*) AS CNT FROM CHEQUE_ENTRIES WHERE UPPER(ENTRY_TYPE) = 'SUBMISSION'`;
    const validationsSql = `SELECT COUNT(*) AS CNT FROM CHEQUE_ENTRIES WHERE UPPER(ENTRY_TYPE) = 'VALIDATION'`;

    const [total] = await conn.query(totalSql);
    const [bounced] = await conn.query(bouncedSql);
    const [cleared] = await conn.query(clearedSql);
    const [submissions] = await conn.query(submissionsSql);
    const [validations] = await conn.query(validationsSql);

    return {
      total: Number(total?.CNT || 0),
      bounced: Number(bounced?.CNT || 0),
      cleared: Number(cleared?.CNT || 0),
      submissions: Number(submissions?.CNT || 0),
      validations: Number(validations?.CNT || 0),
    };
  } catch (error) {
    console.error('Error fetching metrics summary:', error);
    throw error;
  } finally {
    try { if (conn) conn.closeSync?.(); } catch {}
  }
}

async function getRecentActivity(limit = 10) {
  const conn = await getConnection();
  try {
    const sql = `
      SELECT CHEQUE_NO, ACCOUNT_NO, ENTRY_TYPE, STATUS, CREATED_AT
      FROM CHEQUE_ENTRIES
      ORDER BY CREATED_AT DESC
      FETCH FIRST ${Number(limit)} ROWS ONLY
    `;
    const rows = await conn.query(sql);
    return rows.map((r) => ({
      chequeNo: String(r.CHEQUE_NO),
      accountNo: r.ACCOUNT_NO ? String(r.ACCOUNT_NO) : null,
      entryType: String(r.ENTRY_TYPE),
      status: r.STATUS ? String(r.STATUS) : null,
      createdAt: r.CREATED_AT,
    }));
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    throw error;
  } finally {
    try { if (conn) conn.closeSync?.(); } catch {}
  }
}

async function getPerUserValidationCounts() {
  const conn = await getConnection();
  try {
    const sql = `
      SELECT COALESCE(CREATED_BY, 'Unknown') AS USERNAME, COUNT(*) AS CNT
      FROM CHEQUE_ENTRIES
      WHERE UPPER(ENTRY_TYPE) = 'VALIDATION'
      GROUP BY COALESCE(CREATED_BY, 'Unknown')
      ORDER BY CNT DESC
    `;
    const rows = await conn.query(sql);
    return rows.map((r) => ({ username: String(r.USERNAME), count: Number(r.CNT) }));
  } catch (error) {
    console.error('Error fetching per-user counts:', error);
    throw error;
  } finally {
    try { if (conn) conn.closeSync?.(); } catch {}
  }
}

module.exports = {
  createChequeEntry,
  logValidationEvent,
  getMetricsSummary,
  getRecentActivity,
  getPerUserValidationCounts,
};


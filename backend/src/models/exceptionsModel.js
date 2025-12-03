// import { getConnection } from '../config/db2.js';

// export interface ExceptionItem {
//   id: string;
//   type: string;
//   description: string;
//   status: 'OPEN' | 'RESOLVED';
//   createdAt: string;
// }

// export async function getAllExceptions(): Promise<ExceptionItem[]> {
//   const conn = await getConnection();
//   try {
//     const sql = 'SELECT ID, TYPE, DESCRIPTION, STATUS, CREATED_AT FROM EXCEPTIONS ORDER BY CREATED_AT DESC';
//     const rows = await conn.query(sql);
//     return rows.map((r: any) => ({
//       id: String(r.ID),
//       type: String(r.TYPE),
//       description: String(r.DESCRIPTION),
//       status: String(r.STATUS) as 'OPEN' | 'RESOLVED',
//       createdAt: new Date(r.CREATED_AT).toISOString(),
//     }));
//   } finally {
//     conn.closeSync?.();
//     try { await conn.close(); } catch {}
//   }
// }

// export async function resolveException(id: string): Promise<void> {
//   const conn = await getConnection();
//   try {
//     const sql = 'UPDATE EXCEPTIONS SET STATUS = ? WHERE ID = ?';
//     await conn.query(sql, ['RESOLVED', id]);
//   } finally {
//     conn.closeSync?.();
//     try { await conn.close(); } catch {}
//   }
// }









const { getConnection } = require('../config/db2.js');

async function getAllExceptions() {
  const conn = await getConnection();
  try {
    const sql = 'SELECT ID, TYPE, DESCRIPTION, STATUS, CREATED_AT FROM EXCEPTIONS ORDER BY CREATED_AT DESC';
    const rows = await conn.query(sql);
    return rows.map((r) => ({
      id: String(r.ID),
      type: String(r.TYPE),
      description: String(r.DESCRIPTION),
      status: String(r.STATUS),
      createdAt: new Date(r.CREATED_AT).toISOString(),
    }));
  } finally {
    conn.closeSync?.();
    try { await conn.close(); } catch {}
  }
}

async function resolveException(id) {
  const conn = await getConnection();
  try {
    const sql = 'UPDATE EXCEPTIONS SET STATUS = ? WHERE ID = ?';
    await conn.query(sql, ['RESOLVED', id]);
  } finally {
    conn.closeSync?.();
    try { await conn.close(); } catch {}
  }
}

module.exports = {
  getAllExceptions,
  resolveException
};

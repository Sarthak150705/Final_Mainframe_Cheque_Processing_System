// // import { getConnection } from '../config/db2.js';
// // import bcrypt from 'bcryptjs';

// // export interface DbUser {
// //   id: string;
// //   username: string;
// //   passwordHash: string;
// //   role: 'Admin' | 'Employee';
// // }

// // export async function findUserByUsername(username: string): Promise<DbUser | null> {
// //   if (process.env.DEV_MOCK_AUTH === 'true') {
// //     const mockUsers: Record<string, DbUser> = {
// //       admin: {
// //         id: '1',
// //         username: 'admin',
// //         passwordHash: bcrypt.hashSync('admin', 10),
// //         role: 'Admin',
// //       },
// //       employee: {
// //         id: '2',
// //         username: 'employee',
// //         passwordHash: bcrypt.hashSync('employee', 10),
// //         role: 'Employee',
// //       },
// //     };
// //     const key = username.toLowerCase();
// //     return mockUsers[key] || null;
// //   }
// //   const conn = await getConnection();
// //   try {
// //     const sql = 'SELECT ID, USERNAME, PASSWORD_HASH, ROLE FROM USERS WHERE USERNAME = ? FETCH FIRST 1 ROWS ONLY';
// //     const rows = await conn.query(sql, [username]);
// //     if (rows.length === 0) return null;
// //     const row = rows[0] as any;
// //     return {
// //       id: String(row.ID),
// //       username: String(row.USERNAME),
// //       passwordHash: String(row.PASSWORD_HASH),
// //       role: (String(row.ROLE) as 'Admin' | 'Employee'),
// //     };
// //   } finally {
// //     conn.closeSync?.();
// //     try { await conn.close(); } catch {}
// //   }
// // }






// const { getConnection } = require('../config/db2.js');
// const bcrypt = require('bcryptjs');

// async function findUserByUsername(username) {
//   if (process.env.DEV_MOCK_AUTH === 'true') {
//     const mockUsers = {
//       admin: {
//         id: '1',
//         username: 'admin',
//         passwordHash: bcrypt.hashSync('admin', 10),
//         role: 'Admin',
//       },
//       employee: {
//         id: '2',
//         username: 'employee',
//         passwordHash: bcrypt.hashSync('employee', 10),
//         role: 'Employee',
//       },
//     };
//     const key = username.toLowerCase();
//     return mockUsers[key] || null;
//   }
//   const conn = await getConnection();
//   try {
//     const sql = 'SELECT ID, USERNAME, PASSWORD_HASH, ROLE FROM USERS WHERE USERNAME = ? FETCH FIRST 1 ROWS ONLY';
//     const rows = await conn.query(sql, [username]);
//     if (rows.length === 0) return null;
//     const row = rows[0];
//     return {
//       id: String(row.ID),
//       username: String(row.USERNAME),
//       passwordHash: String(row.PASSWORD_HASH),
//       role: String(row.ROLE),
//     };
//   } finally {
//     conn.closeSync?.();
//     try { await conn.close(); } catch {}
//   }
// }

// module.exports = {
//   findUserByUsername
// };




const { getConnection } = require('../config/db2.js');
const bcrypt = require('bcryptjs');

async function findUserByUsername(username) {
  if (process.env.NODE_ENV === 'development' || process.env.DEV_MOCK_AUTH === 'true') {
    const mockUsers = {
      admin: {
        id: '1',
        username: 'admin',
        passwordHash: bcrypt.hashSync('admin', 10),
        role: 'Admin',
      },
      employee: {
        id: '2',
        username: 'employee',
        passwordHash: bcrypt.hashSync('employee', 10),
        role: 'Employee',
      },
    };
    const key = username.toLowerCase();
    return mockUsers[key] || null;
  }

  const conn = await getConnection();
  try {
    const sql = 'SELECT ID, USERNAME, PASSWORD_HASH, ROLE FROM USERS WHERE USERNAME = ? FETCH FIRST 1 ROWS ONLY';
    
    return new Promise((resolve, reject) => {
      conn.query(sql, [username], (err, rows) => {
        if (err) {
          console.error('Query Error:', err);
          reject(err);
          return;
        }
        
        if (!rows || rows.length === 0) {
          resolve(null);
          return;
        }
        
        const row = rows[0];
        resolve({
          id: String(row.ID),
          username: String(row.USERNAME),
          passwordHash: String(row.PASSWORD_HASH),
          role: String(row.ROLE),
        });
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

async function createUser(username, password, role = 'Employee') {
  const conn = await getConnection();
  try {
    // Check if user already exists
    const existingUser = await findUserByUsername(username);
    if (existingUser) {
      throw new Error('User already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO USERS (USERNAME, PASSWORD_HASH, ROLE) VALUES (?, ?, ?)';
    
    return new Promise((resolve, reject) => {
      conn.query(sql, [username, passwordHash, role], (err, result) => {
        if (err) {
          console.error('Query Error:', err);
          reject(err);
          return;
        }
        
        resolve({
          id: String(result.insertId),
          username,
          role,
        });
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

async function getAllUsers() {
  const conn = await getConnection();
  try {
    const sql = 'SELECT ID, USERNAME, ROLE, STATUS, LAST_LOGIN FROM USERS ORDER BY ID';
    
    return new Promise((resolve, reject) => {
      conn.query(sql, (err, rows) => {
        if (err) {
          console.error('Query Error:', err);
          reject(err);
          return;
        }
        
        const result = rows.map((r) => ({
          id: String(r.ID),
          username: String(r.USERNAME),
          role: String(r.ROLE),
          status: String(r.STATUS || 'Active'),
          lastLogin: r.LAST_LOGIN ? new Date(r.LAST_LOGIN).toISOString() : 'Never',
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

async function updateUserStatus(id, status) {
  const conn = await getConnection();
  try {
    const sql = 'UPDATE USERS SET STATUS = ? WHERE ID = ?';
    
    return new Promise((resolve, reject) => {
      conn.query(sql, [status, id], (err) => {
        if (err) {
          console.error('Query Error:', err);
          reject(err);
          return;
        }
        resolve();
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

async function deleteUser(id) {
  const conn = await getConnection();
  try {
    const sql = 'DELETE FROM USERS WHERE ID = ?';
    
    return new Promise((resolve, reject) => {
      conn.query(sql, [id], (err) => {
        if (err) {
          console.error('Query Error:', err);
          reject(err);
          return;
        }
        resolve();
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
  findUserByUsername,
  createUser,
  getAllUsers,
  updateUserStatus,
  deleteUser
};
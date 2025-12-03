// // backend/config/initializeDb.js
// const { getConnection } = require('./db2.js');
// const bcrypt = require('bcryptjs');

// async function initializeDb() {
//   const conn = await getConnection();
//   console.log("Inside initializeDb function");
//   try {
//     // USERS table
//     try {
//       await conn.query(`
//         CREATE TABLE IF NOT EXISTS USERS (
//           ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
//           USERNAME VARCHAR(50) UNIQUE NOT NULL,
//           PASSWORD_HASH VARCHAR(255) NOT NULL,
//           ROLE VARCHAR(50) NOT NULL DEFAULT 'Employee',
//           STATUS VARCHAR(20) DEFAULT 'Active',
//           LAST_LOGIN TIMESTAMP,
//           CREATED_AT TIMESTAMP DEFAULT CURRENT TIMESTAMP
//         )
//       `);
//     } catch (err) {
//       if (err.sqlcode !== 4136) throw err;
//     }

//     // ACCOUNTS table (Saving Accounts)
//     try {
//       await conn.query(`
//         CREATE TABLE IF NOT EXISTS ACCOUNTS (
//           ACCOUNT_NO VARCHAR(20) NOT NULL PRIMARY KEY,
//           HOLDER_NAME VARCHAR(100) NOT NULL,
//           STATUS VARCHAR(20) DEFAULT 'OPEN',
//           CURRENT_BALANCE DECIMAL(15,2) DEFAULT 0,
//           ACCOUNT_TYPE VARCHAR(20) DEFAULT 'SAVING'
//         )
//       `);
//     } catch (err) {
//       if (err.sqlcode !== 4136) throw err;
//     }

//     // CURRENT_ACCOUNTS table
//     try {
//       await conn.query(`
//         CREATE TABLE IF NOT EXISTS CURRENT_ACCOUNTS (
//           ACCOUNT_NO VARCHAR(20) NOT NULL PRIMARY KEY,
//           HOLDER_NAME VARCHAR(100) NOT NULL,
//           CURRENT_BALANCE DECIMAL(15,2) DEFAULT 0,
//           STATUS VARCHAR(20) DEFAULT 'ACTIVE',
//           LINKED_SAVING_ACCOUNT VARCHAR(20),
//           OVERDRAFT_LIMIT DECIMAL(15,2) DEFAULT 0,
//           CREATED_AT TIMESTAMP DEFAULT CURRENT TIMESTAMP,
//           FOREIGN KEY (LINKED_SAVING_ACCOUNT) REFERENCES ACCOUNTS(ACCOUNT_NO)
//         )
//       `);
//     } catch (err) {
//       if (err.sqlcode !== 4136) throw err;
//     }

//     // LOANS table
//     try {
//       await conn.query(`
//         CREATE TABLE IF NOT EXISTS LOANS (
//           LOAN_ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
//           ACCOUNT_NO VARCHAR(20) NOT NULL,
//           LOAN_TYPE VARCHAR(50) NOT NULL,
//           LOAN_AMOUNT DECIMAL(15,2) NOT NULL,
//           OUTSTANDING_AMOUNT DECIMAL(15,2) NOT NULL,
//           INTEREST_RATE DECIMAL(5,2) DEFAULT 0,
//           DISBURSEMENT_DATE DATE,
//           DUE_DATE DATE,
//           STATUS VARCHAR(20) DEFAULT 'ACTIVE',
//           CREATED_AT TIMESTAMP DEFAULT CURRENT TIMESTAMP,
//           FOREIGN KEY (ACCOUNT_NO) REFERENCES CURRENT_ACCOUNTS(ACCOUNT_NO)
//         )
//       `);
//     } catch (err) {
//       if (err.sqlcode !== 4136) throw err;
//     }

//     // CHEQUES table
//     try {
//       await conn.query(`
//         CREATE TABLE IF NOT EXISTS CHEQUES (
//           CHEQUE_NO VARCHAR(25) NOT NULL PRIMARY KEY,
//           ACCOUNT_NO VARCHAR(20) NOT NULL,
//           ISSUE_DATE DATE,
//           FOREIGN KEY (ACCOUNT_NO) REFERENCES ACCOUNTS(ACCOUNT_NO)
//         )
//       `);
//     } catch (err) {
//       if (err.sqlcode !== 4136) throw err;
//     }

//     // CHEQUE_ENTRIES table
//     try {
//       await conn.query(`
//         CREATE TABLE IF NOT EXISTS CHEQUE_ENTRIES (
//           ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
//           CHEQUE_NO VARCHAR(25) NOT NULL,
//           ACCOUNT_NO VARCHAR(20),
//           ENTRY_TYPE VARCHAR(20) NOT NULL,
//           STATUS VARCHAR(30),
//           AMOUNT DECIMAL(15,2),
//           CREATED_BY VARCHAR(50),
//           CREATED_AT TIMESTAMP DEFAULT CURRENT TIMESTAMP
//         )
//       `);
//     } catch (err) {
//       if (err.sqlcode !== 4136) throw err;
//     }

//     // CHEQUE_REQUESTS table
//     try {
//       await conn.query(`
//         CREATE TABLE IF NOT EXISTS CHEQUE_REQUESTS (
//           ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
//           ACCOUNT_NO VARCHAR(20) NOT NULL,
//           CHEQUE_NO VARCHAR(25) NOT NULL,
//           AMOUNT DECIMAL(15,2) NOT NULL,
//           CUSTOMER_NAME VARCHAR(255) NOT NULL,
//           STATUS VARCHAR(20) DEFAULT 'pending',
//           REQUESTED_BY INTEGER,
//           REVIEWED_BY INTEGER,
//           REQUEST_DATE TIMESTAMP DEFAULT CURRENT TIMESTAMP,
//           REVIEW_DATE TIMESTAMP,
//           NOTES VARCHAR(500),
//           FOREIGN KEY (ACCOUNT_NO) REFERENCES ACCOUNTS(ACCOUNT_NO),
//           FOREIGN KEY (REQUESTED_BY) REFERENCES USERS(ID),
//           FOREIGN KEY (REVIEWED_BY) REFERENCES USERS(ID)
//         )
//       `);
//     } catch (err) {
//       if (err.sqlcode !== 4136) throw err;
//     }

//     // Insert default admin user
//     try {
//       const adminPasswordHash = await bcrypt.hash('admin123', 10);
//       await conn.query(`
//         INSERT INTO USERS (USERNAME, PASSWORD_HASH, ROLE, STATUS) 
//         SELECT 'admin', ?, 'Admin', 'Active'
//         FROM SYSIBM.SYSDUMMY1
//         WHERE NOT EXISTS (SELECT 1 FROM USERS WHERE USERNAME = 'admin')
//       `, [adminPasswordHash]);
//       console.log('✅ Admin user created');
//     } catch (err) {
//       console.log('Admin user already exists');
//     }

//     // Insert sample saving accounts
//     try {
//       await conn.query(`
//         INSERT INTO ACCOUNTS (ACCOUNT_NO, HOLDER_NAME, STATUS, CURRENT_BALANCE, ACCOUNT_TYPE) VALUES
//         ('SAV001', 'John Doe', 'OPEN', 15000.00, 'SAVING'),
//         ('SAV002', 'Jane Smith', 'OPEN', 25000.00, 'SAVING'),
//         ('SAV003', 'Mike Johnson', 'OPEN', 5000.00, 'SAVING'),
//         ('SAV004', 'Sarah Wilson', 'OPEN', 35000.00, 'SAVING'),
//         ('SAV005', 'Robert Brown', 'OPEN', 12000.00, 'SAVING'),
//         ('SAV006', 'Emily Davis', 'OPEN', 8000.00, 'SAVING')
//       `);
//       console.log('✅ Sample saving accounts created');
//     } catch (err) {
//       console.log('Sample saving accounts already exist');
//     }

//     // Insert sample current accounts with different scenarios
//     try {
//       await conn.query(`
//         INSERT INTO CURRENT_ACCOUNTS (ACCOUNT_NO, HOLDER_NAME, CURRENT_BALANCE, LINKED_SAVING_ACCOUNT, OVERDRAFT_LIMIT, STATUS) VALUES
//         -- CANNOT ISSUE CHEQUES: Negative balance with loans
//         ('CURR001', 'John Doe', -5000.00, 'SAV001', 10000.00, 'ACTIVE'),
        
//         -- CAN ISSUE CHEQUES: Positive balance, no loans
//         ('CURR002', 'Jane Smith', 1500.00, 'SAV002', 5000.00, 'ACTIVE'),
        
//         -- CANNOT ISSUE CHEQUES: Large negative balance with multiple loans
//         ('CURR003', 'Mike Johnson', -25000.00, 'SAV003', 30000.00, 'ACTIVE'),
        
//         -- CAN ISSUE CHEQUES: Positive balance, no loans
//         ('CURR004', 'Sarah Wilson', 5000.00, 'SAV004', 10000.00, 'ACTIVE'),
        
//         -- CANNOT ISSUE CHEQUES: Zero balance but has active loans
//         ('CURR005', 'Robert Brown', 0.00, 'SAV005', 8000.00, 'ACTIVE'),
        
//         -- CAN ISSUE CHEQUES: Good positive balance, no loans
//         ('CURR006', 'Emily Davis', 8000.00, 'SAV006', 12000.00, 'ACTIVE')
//       `);
//       console.log('✅ Sample current accounts created');
//     } catch (err) {
//       console.log('Sample current accounts already exist');
//     }

//     // Insert sample loans for testing different scenarios
//     try {
//       await conn.query(`
//         INSERT INTO LOANS (ACCOUNT_NO, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, INTEREST_RATE, DISBURSEMENT_DATE, DUE_DATE, STATUS) VALUES
//         -- Loans for CURR001 (John Doe) - CANNOT ISSUE CHEQUES
//         ('CURR001', 'PERSONAL_LOAN', 10000.00, 5000.00, 12.50, '2024-01-15', '2025-01-15', 'ACTIVE'),
//         ('CURR001', 'CAR_LOAN', 20000.00, 15000.00, 8.50, '2024-02-01', '2026-02-01', 'ACTIVE'),
        
//         -- NO LOANS for CURR002 (Jane Smith) - CAN ISSUE CHEQUES
        
//         -- Loans for CURR003 (Mike Johnson) - CANNOT ISSUE CHEQUES
//         ('CURR003', 'HOME_LOAN', 500000.00, 475000.00, 7.20, '2023-11-20', '2043-11-20', 'ACTIVE'),
//         ('CURR003', 'PERSONAL_LOAN', 5000.00, 3000.00, 11.00, '2024-03-10', '2025-03-10', 'ACTIVE'),
//         ('CURR003', 'EDUCATION_LOAN', 15000.00, 12000.00, 6.50, '2024-05-15', '2030-05-15', 'ACTIVE'),
        
//         -- NO LOANS for CURR004 (Sarah Wilson) - CAN ISSUE CHEQUES
        
//         -- Loans for CURR005 (Robert Brown) - CANNOT ISSUE CHEQUES (even though balance is 0)
//         ('CURR005', 'BUSINESS_LOAN', 30000.00, 25000.00, 9.75, '2024-04-01', '2027-04-01', 'ACTIVE'),
        
//         -- NO LOANS for CURR006 (Emily Davis) - CAN ISSUE CHEQUES
        
//         -- Additional loans for CURR001 to show multiple loan scenario
//         ('CURR001', 'HOME_IMPROVEMENT', 8000.00, 6000.00, 10.25, '2024-06-01', '2026-06-01', 'ACTIVE')
//       `);
//       console.log('✅ Sample loans created');
//     } catch (err) {
//       console.log('Sample loans already exist');
//     }

//     // Insert some sample cheques for testing
//     try {
//       await conn.query(`
//         INSERT INTO CHEQUES (CHEQUE_NO, ACCOUNT_NO, ISSUE_DATE) VALUES
//         ('CHQ100001123456789SAV00101', 'SAV001', '2024-01-15'),
//         ('CHQ100002123456789SAV00101', 'SAV001', '2024-01-15'),
//         ('CHQ200001123456789SAV00201', 'SAV002', '2024-02-01'),
//         ('CHQ300001123456789SAV00301', 'SAV003', '2024-03-10')
//       `);
//       console.log('✅ Sample cheques created');
//     } catch (err) {
//       console.log('Sample cheques already exist');
//     }

//     console.log('✅ DB initialized and all tables are ready with test data.');
    
//     // Display test scenarios summary
//     console.log('\n📋 TEST SCENARIOS CREATED:');
//     console.log('========================');
//     console.log('❌ CANNOT ISSUE CHEQUES:');
//     console.log('   CURR001 - John Doe: Negative balance (-5000) + $26,000 in loans');
//     console.log('   CURR003 - Mike Johnson: Large negative balance (-25000) + $490,000 in loans');
//     console.log('   CURR005 - Robert Brown: Zero balance + $25,000 in loans');
//     console.log('');
//     console.log('✅ CAN ISSUE CHEQUES:');
//     console.log('   CURR002 - Jane Smith: Positive balance (1500) + no loans');
//     console.log('   CURR004 - Sarah Wilson: Positive balance (5000) + no loans');
//     console.log('   CURR006 - Emily Davis: Good positive balance (8000) + no loans');
//     console.log('');
//     console.log('💡 TESTING INSTRUCTIONS:');
//     console.log('   - Try to issue cheques for SAV002, SAV004, SAV006 (should be ALLOWED)');
//     console.log('   - Try to issue cheques for SAV001, SAV003, SAV005 (should be BLOCKED)');

//   } catch (err) {
//     console.error('❌ DB Initialization Error:', err);
//   } finally {
//     try { await conn.close(); } catch {}
//   }
// }

// module.exports = {
//   initializeDb
// };


// backend/config/initializeDb.js
const { getConnection } = require('./db2.js');
const bcrypt = require('bcryptjs');

async function initializeDb() {
  const conn = await getConnection();
  console.log("Inside initializeDb function");
  try {
    // Drop all tables except USERS
    console.log('🗑️  Dropping existing tables (except USERS)...');
    
    try {
      await conn.query(`DROP TABLE CHEQUE_REQUESTS`);
      console.log('✅ Dropped CHEQUE_REQUESTS table');
    } catch (err) {
      if (err.sqlcode !== -204) console.log('CHEQUE_REQUESTS table did not exist');
    }
    
    try {
      await conn.query(`DROP TABLE CHEQUE_ENTRIES`);
      console.log('✅ Dropped CHEQUE_ENTRIES table');
    } catch (err) {
      if (err.sqlcode !== -204) console.log('CHEQUE_ENTRIES table did not exist');
    }
    
    try {
      await conn.query(`DROP TABLE CHEQUES`);
      console.log('✅ Dropped CHEQUES table');
    } catch (err) {
      if (err.sqlcode !== -204) console.log('CHEQUES table did not exist');
    }
    
    try {
      await conn.query(`DROP TABLE LOANS`);
      console.log('✅ Dropped LOANS table');
    } catch (err) {
      if (err.sqlcode !== -204) console.log('LOANS table did not exist');
    }
    
    try {
      await conn.query(`DROP TABLE CURRENT_ACCOUNTS`);
      console.log('✅ Dropped CURRENT_ACCOUNTS table');
    } catch (err) {
      if (err.sqlcode !== -204) console.log('CURRENT_ACCOUNTS table did not exist');
    }
    
    try {
      await conn.query(`DROP TABLE ACCOUNTS`);
      console.log('✅ Dropped ACCOUNTS table');
    } catch (err) {
      if (err.sqlcode !== -204) console.log('ACCOUNTS table did not exist');
    }
    
    try {
      await conn.query(`DROP TABLE EXCEPTIONS`);
      console.log('✅ Dropped EXCEPTIONS table');
    } catch (err) {
      if (err.sqlcode !== -204) console.log('EXCEPTIONS table did not exist');
    }

    console.log('✅ All tables dropped successfully (except USERS)');

    // Create ACCOUNTS table (Saving Accounts)
    try {
      await conn.query(`
        CREATE TABLE ACCOUNTS (
          ACCOUNT_NO VARCHAR(20) NOT NULL PRIMARY KEY,
          HOLDER_NAME VARCHAR(100) NOT NULL,
          STATUS VARCHAR(20) DEFAULT 'OPEN',
          CURRENT_BALANCE DECIMAL(15,2) DEFAULT 0,
          ACCOUNT_TYPE VARCHAR(20) DEFAULT 'SAVING'
        )
      `);
      console.log('✅ ACCOUNTS table created');
    } catch (err) {
      console.error('Error creating ACCOUNTS table:', err);
      throw err;
    }

    // Create CURRENT_ACCOUNTS table
    try {
      await conn.query(`
        CREATE TABLE CURRENT_ACCOUNTS (
          ACCOUNT_NO VARCHAR(20) NOT NULL PRIMARY KEY,
          HOLDER_NAME VARCHAR(100) NOT NULL,
          CURRENT_BALANCE DECIMAL(15,2) DEFAULT 0,
          STATUS VARCHAR(20) DEFAULT 'ACTIVE',
          LINKED_SAVING_ACCOUNT VARCHAR(20),
          OVERDRAFT_LIMIT DECIMAL(15,2) DEFAULT 0,
          CREATED_AT TIMESTAMP DEFAULT CURRENT TIMESTAMP,
          FOREIGN KEY (LINKED_SAVING_ACCOUNT) REFERENCES ACCOUNTS(ACCOUNT_NO)
        )
      `);
      console.log('✅ CURRENT_ACCOUNTS table created');
    } catch (err) {
      console.error('Error creating CURRENT_ACCOUNTS table:', err);
      throw err;
    }

    // Create LOANS table
    try {
      await conn.query(`
        CREATE TABLE LOANS (
          LOAN_ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          ACCOUNT_NO VARCHAR(20) NOT NULL,
          LOAN_TYPE VARCHAR(50) NOT NULL,
          LOAN_AMOUNT DECIMAL(15,2) NOT NULL,
          OUTSTANDING_AMOUNT DECIMAL(15,2) NOT NULL,
          INTEREST_RATE DECIMAL(5,2) DEFAULT 0,
          DISBURSEMENT_DATE DATE,
          DUE_DATE DATE,
          STATUS VARCHAR(20) DEFAULT 'ACTIVE',
          CREATED_AT TIMESTAMP DEFAULT CURRENT TIMESTAMP,
          FOREIGN KEY (ACCOUNT_NO) REFERENCES CURRENT_ACCOUNTS(ACCOUNT_NO)
        )
      `);
      console.log('✅ LOANS table created');
    } catch (err) {
      console.error('Error creating LOANS table:', err);
      throw err;
    }

    // Create CHEQUES table
    try {
      await conn.query(`
        CREATE TABLE CHEQUES (
          CHEQUE_NO VARCHAR(25) NOT NULL PRIMARY KEY,
          ACCOUNT_NO VARCHAR(20) NOT NULL,
          ISSUE_DATE DATE,
          FOREIGN KEY (ACCOUNT_NO) REFERENCES ACCOUNTS(ACCOUNT_NO)
        )
      `);
      console.log('✅ CHEQUES table created');
    } catch (err) {
      console.error('Error creating CHEQUES table:', err);
      throw err;
    }

    // Create CHEQUE_ENTRIES table
    try {
      await conn.query(`
        CREATE TABLE CHEQUE_ENTRIES (
          ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          CHEQUE_NO VARCHAR(25) NOT NULL,
          ACCOUNT_NO VARCHAR(20),
          ENTRY_TYPE VARCHAR(20) NOT NULL,
          STATUS VARCHAR(30),
          AMOUNT DECIMAL(15,2),
          CREATED_BY VARCHAR(50),
          CREATED_AT TIMESTAMP DEFAULT CURRENT TIMESTAMP
        )
      `);
      console.log('✅ CHEQUE_ENTRIES table created');
    } catch (err) {
      console.error('Error creating CHEQUE_ENTRIES table:', err);
      throw err;
    }

    // Create CHEQUE_REQUESTS table
    try {
      await conn.query(`
        CREATE TABLE CHEQUE_REQUESTS (
          ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          ACCOUNT_NO VARCHAR(20) NOT NULL,
          CHEQUE_NO VARCHAR(25) NOT NULL,
          AMOUNT DECIMAL(15,2) NOT NULL,
          CUSTOMER_NAME VARCHAR(255) NOT NULL,
          STATUS VARCHAR(20) DEFAULT 'pending',
          REQUESTED_BY INTEGER,
          REVIEWED_BY INTEGER,
          REQUEST_DATE TIMESTAMP DEFAULT CURRENT TIMESTAMP,
          REVIEW_DATE TIMESTAMP,
          NOTES VARCHAR(500),
          FOREIGN KEY (ACCOUNT_NO) REFERENCES ACCOUNTS(ACCOUNT_NO),
          FOREIGN KEY (REQUESTED_BY) REFERENCES USERS(ID),
          FOREIGN KEY (REVIEWED_BY) REFERENCES USERS(ID)
        )
      `);
      console.log('✅ CHEQUE_REQUESTS table created');
    } catch (err) {
      console.error('Error creating CHEQUE_REQUESTS table:', err);
      throw err;
    }

    // Insert sample saving accounts
    // try {
    //   await conn.query(`
    //     INSERT INTO ACCOUNTS (ACCOUNT_NO, HOLDER_NAME, STATUS, CURRENT_BALANCE, ACCOUNT_TYPE) VALUES
    //     ('SAV001', 'John Doe', 'OPEN', 15000.00, 'SAVING'),
    //     ('SAV002', 'Jane Smith', 'OPEN', 25000.00, 'SAVING'),
    //     ('SAV003', 'Mike Johnson', 'OPEN', 5000.00, 'SAVING'),
    //     ('SAV004', 'Sarah Wilson', 'OPEN', 35000.00, 'SAVING'),
    //     ('SAV005', 'Robert Brown', 'OPEN', 12000.00, 'SAVING'),
    //     ('SAV006', 'Emily Davis', 'OPEN', 8000.00, 'SAVING')
    //   `);
    //   console.log('✅ Sample saving accounts created');
    // } catch (err) {
    //   console.error('Error creating saving accounts:', err);
    //   throw err;
    // }

    // Insert sample current accounts with proper linking
    // try {
    //   await conn.query(`
    //     INSERT INTO CURRENT_ACCOUNTS (ACCOUNT_NO, HOLDER_NAME, CURRENT_BALANCE, LINKED_SAVING_ACCOUNT, OVERDRAFT_LIMIT, STATUS) VALUES
    //     -- CANNOT ISSUE CHEQUES: Negative balance with loans
    //     ('CURR001', 'John Doe', -5000.00, 'SAV001', 10000.00, 'ACTIVE'),
        
    //     -- CAN ISSUE CHEQUES: Positive balance, no loans
    //     ('CURR002', 'Jane Smith', 1500.00, 'SAV002', 5000.00, 'ACTIVE'),
        
    //     -- CANNOT ISSUE CHEQUES: Large negative balance with multiple loans
    //     ('CURR003', 'Mike Johnson', -25000.00, 'SAV003', 30000.00, 'ACTIVE'),
        
    //     -- CAN ISSUE CHEQUES: Positive balance, no loans
    //     ('CURR004', 'Sarah Wilson', 5000.00, 'SAV004', 10000.00, 'ACTIVE'),
        
    //     -- CANNOT ISSUE CHEQUES: Zero balance but has active loans
    //     ('CURR005', 'Robert Brown', 0.00, 'SAV005', 8000.00, 'ACTIVE'),
        
    //     -- CAN ISSUE CHEQUES: Good positive balance, no loans
    //     ('CURR006', 'Emily Davis', 8000.00, 'SAV006', 12000.00, 'ACTIVE')
    //   `);
    //   console.log('✅ Sample current accounts created with proper linking');
    // } catch (err) {
    //   console.error('Error creating current accounts:', err);
    //   throw err;
    // }

    // Insert sample loans for testing different scenarios
    // try {
    //   await conn.query(`
    //     INSERT INTO LOANS (ACCOUNT_NO, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, INTEREST_RATE, DISBURSEMENT_DATE, DUE_DATE, STATUS) VALUES
    //     -- Loans for CURR001 (John Doe) - CANNOT ISSUE CHEQUES
    //     ('CURR001', 'PERSONAL_LOAN', 10000.00, 5000.00, 12.50, '2024-01-15', '2025-01-15', 'ACTIVE'),
    //     ('CURR001', 'CAR_LOAN', 20000.00, 15000.00, 8.50, '2024-02-01', '2026-02-01', 'ACTIVE'),
        
    //     -- NO LOANS for CURR002 (Jane Smith) - CAN ISSUE CHEQUES
        
    //     -- Loans for CURR003 (Mike Johnson) - CANNOT ISSUE CHEQUES
    //     ('CURR003', 'HOME_LOAN', 500000.00, 475000.00, 7.20, '2023-11-20', '2043-11-20', 'ACTIVE'),
    //     ('CURR003', 'PERSONAL_LOAN', 5000.00, 3000.00, 11.00, '2024-03-10', '2025-03-10', 'ACTIVE'),
        
    //     -- NO LOANS for CURR004 (Sarah Wilson) - CAN ISSUE CHEQUES
        
    //     -- Loans for CURR005 (Robert Brown) - CANNOT ISSUE CHEQUES (even though balance is 0)
    //     ('CURR005', 'BUSINESS_LOAN', 30000.00, 25000.00, 9.75, '2024-04-01', '2027-04-01', 'ACTIVE'),
        
    //     -- NO LOANS for CURR006 (Emily Davis) - CAN ISSUE CHEQUES
        
    //     -- Additional loans for CURR001 to show multiple loan scenario
    //     ('CURR001', 'HOME_IMPROVEMENT', 8000.00, 6000.00, 10.25, '2024-06-01', '2026-06-01', 'ACTIVE')
    //   `);
    //   console.log('✅ Sample loans created');
    // } catch (err) {
    //   console.error('Error creating loans:', err);
    //   throw err;
    // }

    // Insert some sample cheques for testing
    // try {
    //   await conn.query(`
    //     INSERT INTO CHEQUES (CHEQUE_NO, ACCOUNT_NO, ISSUE_DATE) VALUES
    //     ('CHQ100001123456789SAV00101', 'SAV001', '2024-01-15'),
    //     ('CHQ100002123456789SAV00101', 'SAV001', '2024-01-15'),
    //     ('CHQ200001123456789SAV00201', 'SAV002', '2024-02-01'),
    //     ('CHQ300001123456789SAV00301', 'SAV003', '2024-03-10')
    //   `);
    //   console.log('✅ Sample cheques created');
    // } catch (err) {
    //   console.error('Error creating cheques:', err);
    //   throw err;
    // }

    // console.log('\n🎉 DB initialized and all tables are ready with test data.');
    
    // // Display test scenarios summary
    // console.log('\n📋 TEST SCENARIOS CREATED:');
    // console.log('========================');
    // console.log('❌ CANNOT ISSUE CHEQUES:');
    // console.log('   SAV001 → John Doe (Linked to CURR001: -5000 balance + $26,000 loans)');
    // console.log('   SAV003 → Mike Johnson (Linked to CURR003: -25000 balance + $478,000 loans)');
    // console.log('   SAV005 → Robert Brown (Linked to CURR005: 0 balance + $25,000 loans)');
    // console.log('');
    // console.log('✅ CAN ISSUE CHEQUES:');
    // console.log('   SAV002 → Jane Smith (Linked to CURR002: +1500 balance + no loans)');
    // console.log('   SAV004 → Sarah Wilson (Linked to CURR004: +5000 balance + no loans)');
    // console.log('   SAV006 → Emily Davis (Linked to CURR006: +8000 balance + no loans)');
    // console.log('');
    // console.log('💡 TESTING INSTRUCTIONS:');
    // console.log('   - Try to issue cheques for SAV002, SAV004, SAV006 (should be ALLOWED)');
    // console.log('   - Try to issue cheques for SAV001, SAV003, SAV005 (should be BLOCKED)');
    // console.log('');
    // console.log('🔗 LINKING SUMMARY:');
    // console.log('   SAV001 ↔ CURR001 (John Doe)');
    // console.log('   SAV002 ↔ CURR002 (Jane Smith)');
    // console.log('   SAV003 ↔ CURR003 (Mike Johnson)');
    // console.log('   SAV004 ↔ CURR004 (Sarah Wilson)');
    // console.log('   SAV005 ↔ CURR005 (Robert Brown)');
    // console.log('   SAV006 ↔ CURR006 (Emily Davis)');

  } catch (err) {
    console.error('❌ DB Initialization Error:', err);
  } finally {
    try { await conn.close(); } catch {}
  }
}

module.exports = {
  initializeDb
};
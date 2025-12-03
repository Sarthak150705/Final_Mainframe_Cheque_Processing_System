// // // // // backend/controllers/loanController.js
// // // // const { getConnection } = require('../config/db2.js');

// // // // class LoanController {
// // // //   static async getAccountLoans(req, res) {
// // // //     const { accountNo } = req.params;
    
// // // //     if (!accountNo) {
// // // //       return res.status(400).json({
// // // //         success: false,
// // // //         message: 'Account number is required'
// // // //       });
// // // //     }

// // // //     const conn = await getConnection();
// // // //     try {
// // // //       // Get current account details
// // // //       const accountQuery = `
// // // //         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS, 
// // // //                CA.LINKED_SAVING_ACCOUNT, CA.OVERDRAFT_LIMIT,
// // // //                A.CURRENT_BALANCE as SAVING_BALANCE
// // // //         FROM CURRENT_ACCOUNTS CA
// // // //         LEFT JOIN ACCOUNTS A ON CA.LINKED_SAVING_ACCOUNT = A.ACCOUNT_NO
// // // //         WHERE CA.ACCOUNT_NO = ?
// // // //       `;
      
// // // //       const accountResult = await conn.query(accountQuery, [accountNo]);
      
// // // //       if (accountResult.length === 0) {
// // // //         return res.status(404).json({
// // // //           success: false,
// // // //           message: 'Current account not found'
// // // //         });
// // // //       }

// // // //       const account = accountResult[0];

// // // //       // Get all loans for this account
// // // //       const loansQuery = `
// // // //         SELECT LOAN_ID, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, 
// // // //                INTEREST_RATE, DISBURSEMENT_DATE, DUE_DATE, STATUS
// // // //         FROM LOANS 
// // // //         WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
// // // //         ORDER BY DISBURSEMENT_DATE DESC
// // // //       `;
      
// // // //       const loansResult = await conn.query(loansQuery, [accountNo]);
      
// // // //       // Calculate total outstanding
// // // //       const totalOutstanding = loansResult.reduce((sum, loan) => 
// // // //         sum + parseFloat(loan.OUTSTANDING_AMOUNT), 0
// // // //       );

// // // //       res.json({
// // // //         success: true,
// // // //         data: {
// // // //           account: {
// // // //             accountNo: account.ACCOUNT_NO,
// // // //             holderName: account.HOLDER_NAME,
// // // //             currentBalance: parseFloat(account.CURRENT_BALANCE),
// // // //             status: account.STATUS,
// // // //             linkedSavingAccount: account.LINKED_SAVING_ACCOUNT,
// // // //             savingBalance: parseFloat(account.SAVING_BALANCE || 0),
// // // //             overdraftLimit: parseFloat(account.OVERDRAFT_LIMIT)
// // // //           },
// // // //           loans: loansResult.map(loan => ({
// // // //             loanId: loan.LOAN_ID,
// // // //             loanType: loan.LOAN_TYPE,
// // // //             loanAmount: parseFloat(loan.LOAN_AMOUNT),
// // // //             outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT),
// // // //             interestRate: parseFloat(loan.INTEREST_RATE),
// // // //             disbursementDate: loan.DISBURSEMENT_DATE,
// // // //             dueDate: loan.DUE_DATE,
// // // //             status: loan.STATUS
// // // //           })),
// // // //           summary: {
// // // //             totalOutstanding,
// // // //             hasActiveLoans: loansResult.length > 0,
// // // //             isBalanceNegative: parseFloat(account.CURRENT_BALANCE) < 0,
// // // //             canIssueCheque: parseFloat(account.CURRENT_BALANCE) >= 0 && loansResult.length === 0
// // // //           }
// // // //         }
// // // //       });

// // // //     } catch (error) {
// // // //       console.error('Get account loans error:', error);
// // // //       res.status(500).json({
// // // //         success: false,
// // // //         message: 'Failed to fetch account loan details'
// // // //       });
// // // //     } finally {
// // // //       try { await conn.close(); } catch {}
// // // //     }
// // // //   }

// // // //   static async generateLoanReport(req, res) {
// // // //     const { accountNo, format = 'pdf' } = req.query;

// // // //     const conn = await getConnection();
// // // //     try {
// // // //       let query = `
// // // //         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, 
// // // //                L.LOAN_TYPE, L.LOAN_AMOUNT, L.OUTSTANDING_AMOUNT,
// // // //                L.INTEREST_RATE, L.DISBURSEMENT_DATE, L.DUE_DATE
// // // //         FROM CURRENT_ACCOUNTS CA
// // // //         LEFT JOIN LOANS L ON CA.ACCOUNT_NO = L.ACCOUNT_NO AND L.STATUS = 'ACTIVE'
// // // //         WHERE 1=1
// // // //       `;
      
// // // //       const params = [];
      
// // // //       if (accountNo) {
// // // //         query += ' AND CA.ACCOUNT_NO = ?';
// // // //         params.push(accountNo);
// // // //       }

// // // //       const result = await conn.query(query, params);

// // // //       // Group by account
// // // //       const reportData = {};
// // // //       result.forEach(row => {
// // // //         if (!reportData[row.ACCOUNT_NO]) {
// // // //           reportData[row.ACCOUNT_NO] = {
// // // //             accountNo: row.ACCOUNT_NO,
// // // //             holderName: row.HOLDER_NAME,
// // // //             currentBalance: parseFloat(row.CURRENT_BALANCE),
// // // //             loans: []
// // // //           };
// // // //         }
        
// // // //         if (row.LOAN_TYPE) {
// // // //           reportData[row.ACCOUNT_NO].loans.push({
// // // //             loanType: row.LOAN_TYPE,
// // // //             loanAmount: parseFloat(row.LOAN_AMOUNT),
// // // //             outstandingAmount: parseFloat(row.OUTSTANDING_AMOUNT),
// // // //             interestRate: parseFloat(row.INTEREST_RATE),
// // // //             disbursementDate: row.DISBURSEMENT_DATE,
// // // //             dueDate: row.DUE_DATE
// // // //           });
// // // //         }
// // // //       });

// // // //       const data = Object.values(reportData);

// // // //       // Generate report based on format
// // // //       if (format === 'csv') {
// // // //         return this.generateCSVReport(res, data);
// // // //       } else if (format === 'json') {
// // // //         return res.json({
// // // //           success: true,
// // // //           data: data,
// // // //           generatedAt: new Date().toISOString()
// // // //         });
// // // //       } else {
// // // //         return this.generatePDFReport(res, data, accountNo);
// // // //       }

// // // //     } catch (error) {
// // // //       console.error('Generate loan report error:', error);
// // // //       res.status(500).json({
// // // //         success: false,
// // // //         message: 'Failed to generate loan report'
// // // //       });
// // // //     } finally {
// // // //       try { await conn.close(); } catch {}
// // // //     }
// // // //   }

// // // //   static generateCSVReport(res, data) {
// // // //     let csv = 'Account No,Holder Name,Current Balance,Loan Type,Loan Amount,Outstanding Amount,Interest Rate,Due Date\n';
    
// // // //     data.forEach(account => {
// // // //       if (account.loans.length === 0) {
// // // //         csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},No Active Loans,0,0,0,N/A\n`;
// // // //       } else {
// // // //         account.loans.forEach(loan => {
// // // //           csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},"${loan.loanType}",${loan.loanAmount},${loan.outstandingAmount},${loan.interestRate},"${loan.dueDate}"\n`;
// // // //         });
// // // //       }
// // // //     });

// // // //     res.setHeader('Content-Type', 'text/csv');
// // // //     res.setHeader('Content-Disposition', `attachment; filename="loan-report-${Date.now()}.csv"`);
// // // //     res.send(csv);
// // // //   }

// // // //   static generatePDFReport(res, data, accountNo) {
// // // //     // Simple text-based PDF simulation - in production, use a PDF library like pdfkit
// // // //     let pdfContent = `LOAN REPORT\nGenerated: ${new Date().toLocaleString()}\n\n`;
    
// // // //     if (accountNo) {
// // // //       pdfContent += `Account: ${accountNo}\n`;
// // // //     }
    
// // // //     pdfContent += '='.repeat(50) + '\n\n';

// // // //     data.forEach(account => {
// // // //       pdfContent += `Account No: ${account.accountNo}\n`;
// // // //       pdfContent += `Holder Name: ${account.holderName}\n`;
// // // //       pdfContent += `Current Balance: $${account.currentBalance.toFixed(2)}\n`;
      
// // // //       if (account.loans.length === 0) {
// // // //         pdfContent += 'Active Loans: None\n';
// // // //       } else {
// // // //         pdfContent += 'Active Loans:\n';
// // // //         account.loans.forEach(loan => {
// // // //           pdfContent += `  - ${loan.loanType}: $${loan.outstandingAmount.toFixed(2)} (Due: ${loan.dueDate})\n`;
// // // //         });
// // // //       }
// // // //       pdfContent += '\n' + '-'.repeat(30) + '\n\n';
// // // //     });

// // // //     res.setHeader('Content-Type', 'application/pdf');
// // // //     res.setHeader('Content-Disposition', `attachment; filename="loan-report-${Date.now()}.pdf"`);
// // // //     res.send(pdfContent);
// // // //   }
// // // // }

// // // // module.exports = LoanController;





// // // // backend/controllers/loanController.js
// // // const { getConnection } = require('../config/db2.js');

// // // class LoanController {
// // //   static async getAccountLoans(req, res) {
// // //     const { accountNo } = req.params;
    
// // //     if (!accountNo) {
// // //       return res.status(400).json({
// // //         success: false,
// // //         message: 'Account number is required'
// // //       });
// // //     }

// // //     const conn = await getConnection();
// // //     try {
// // //       // Get current account details
// // //       const accountQuery = `
// // //         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS, 
// // //                CA.LINKED_SAVING_ACCOUNT, CA.OVERDRAFT_LIMIT,
// // //                A.CURRENT_BALANCE as SAVING_BALANCE
// // //         FROM CURRENT_ACCOUNTS CA
// // //         LEFT JOIN ACCOUNTS A ON CA.LINKED_SAVING_ACCOUNT = A.ACCOUNT_NO
// // //         WHERE CA.ACCOUNT_NO = ?
// // //       `;
      
// // //       const accountResult = await conn.query(accountQuery, [accountNo]);
      
// // //       if (accountResult.length === 0) {
// // //         return res.status(404).json({
// // //           success: false,
// // //           message: 'Current account not found'
// // //         });
// // //       }

// // //       const account = accountResult[0];

// // //       // Get all loans for this account
// // //       const loansQuery = `
// // //         SELECT LOAN_ID, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, 
// // //                INTEREST_RATE, DISBURSEMENT_DATE, DUE_DATE, STATUS
// // //         FROM LOANS 
// // //         WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
// // //         ORDER BY DISBURSEMENT_DATE DESC
// // //       `;
      
// // //       const loansResult = await conn.query(loansQuery, [accountNo]);
      
// // //       // Calculate total outstanding
// // //       const totalOutstanding = loansResult.reduce((sum, loan) => 
// // //         sum + parseFloat(loan.OUTSTANDING_AMOUNT), 0
// // //       );

// // //       res.json({
// // //         success: true,
// // //         data: {
// // //           account: {
// // //             accountNo: account.ACCOUNT_NO,
// // //             holderName: account.HOLDER_NAME,
// // //             currentBalance: parseFloat(account.CURRENT_BALANCE),
// // //             status: account.STATUS,
// // //             linkedSavingAccount: account.LINKED_SAVING_ACCOUNT,
// // //             savingBalance: parseFloat(account.SAVING_BALANCE || 0),
// // //             overdraftLimit: parseFloat(account.OVERDRAFT_LIMIT)
// // //           },
// // //           loans: loansResult.map(loan => ({
// // //             loanId: loan.LOAN_ID,
// // //             loanType: loan.LOAN_TYPE,
// // //             loanAmount: parseFloat(loan.LOAN_AMOUNT),
// // //             outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT),
// // //             interestRate: parseFloat(loan.INTEREST_RATE),
// // //             disbursementDate: loan.DISBURSEMENT_DATE,
// // //             dueDate: loan.DUE_DATE,
// // //             status: loan.STATUS
// // //           })),
// // //           summary: {
// // //             totalOutstanding,
// // //             hasActiveLoans: loansResult.length > 0,
// // //             isBalanceNegative: parseFloat(account.CURRENT_BALANCE) < 0,
// // //             canIssueCheque: parseFloat(account.CURRENT_BALANCE) >= 0 && loansResult.length === 0
// // //           }
// // //         }
// // //       });

// // //     } catch (error) {
// // //       console.error('Get account loans error:', error);
// // //       res.status(500).json({
// // //         success: false,
// // //         message: 'Failed to fetch account loan details'
// // //       });
// // //     } finally {
// // //       try { await conn.close(); } catch {}
// // //     }
// // //   }

// // //   static async generateLoanReport(req, res) {
// // //     const { accountNo, format = 'pdf' } = req.query;

// // //     const conn = await getConnection();
// // //     try {
// // //       let query = `
// // //         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, 
// // //                L.LOAN_TYPE, L.LOAN_AMOUNT, L.OUTSTANDING_AMOUNT,
// // //                L.INTEREST_RATE, L.DISBURSEMENT_DATE, L.DUE_DATE
// // //         FROM CURRENT_ACCOUNTS CA
// // //         LEFT JOIN LOANS L ON CA.ACCOUNT_NO = L.ACCOUNT_NO AND L.STATUS = 'ACTIVE'
// // //         WHERE 1=1
// // //       `;
      
// // //       const params = [];
      
// // //       if (accountNo) {
// // //         query += ' AND CA.ACCOUNT_NO = ?';
// // //         params.push(accountNo);
// // //       }

// // //       const result = await conn.query(query, params);

// // //       // Group by account
// // //       const reportData = {};
// // //       result.forEach(row => {
// // //         if (!reportData[row.ACCOUNT_NO]) {
// // //           reportData[row.ACCOUNT_NO] = {
// // //             accountNo: row.ACCOUNT_NO,
// // //             holderName: row.HOLDER_NAME,
// // //             currentBalance: parseFloat(row.CURRENT_BALANCE),
// // //             loans: []
// // //           };
// // //         }
        
// // //         if (row.LOAN_TYPE) {
// // //           reportData[row.ACCOUNT_NO].loans.push({
// // //             loanType: row.LOAN_TYPE,
// // //             loanAmount: parseFloat(row.LOAN_AMOUNT),
// // //             outstandingAmount: parseFloat(row.OUTSTANDING_AMOUNT),
// // //             interestRate: parseFloat(row.INTEREST_RATE),
// // //             disbursementDate: row.DISBURSEMENT_DATE,
// // //             dueDate: row.DUE_DATE
// // //           });
// // //         }
// // //       });

// // //       const data = Object.values(reportData);

// // //       // Generate report based on format
// // //       if (format === 'csv') {
// // //         return this.generateCSVReport(res, data);
// // //       } else if (format === 'json') {
// // //         return res.json({
// // //           success: true,
// // //           data: data,
// // //           generatedAt: new Date().toISOString()
// // //         });
// // //       } else {
// // //         return this.generatePDFReport(res, data, accountNo);
// // //       }

// // //     } catch (error) {
// // //       console.error('Generate loan report error:', error);
// // //       res.status(500).json({
// // //         success: false,
// // //         message: 'Failed to generate loan report'
// // //       });
// // //     } finally {
// // //       try { await conn.close(); } catch {}
// // //     }
// // //   }

// // //   static generateCSVReport(res, data) {
// // //     let csv = 'Account No,Holder Name,Current Balance,Loan Type,Loan Amount,Outstanding Amount,Interest Rate,Due Date\n';
    
// // //     data.forEach(account => {
// // //       if (account.loans.length === 0) {
// // //         csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},No Active Loans,0,0,0,N/A\n`;
// // //       } else {
// // //         account.loans.forEach(loan => {
// // //           csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},"${loan.loanType}",${loan.loanAmount},${loan.outstandingAmount},${loan.interestRate},"${loan.dueDate}"\n`;
// // //         });
// // //       }
// // //     });

// // //     res.setHeader('Content-Type', 'text/csv');
// // //     res.setHeader('Content-Disposition', `attachment; filename="loan-report-${Date.now()}.csv"`);
// // //     res.send(csv);
// // //   }

// // //   static generatePDFReport(res, data, accountNo) {
// // //     // Simple text-based PDF simulation
// // //     let pdfContent = `LOAN REPORT\nGenerated: ${new Date().toLocaleString()}\n\n`;
    
// // //     if (accountNo) {
// // //       pdfContent += `Account: ${accountNo}\n`;
// // //     }
    
// // //     pdfContent += '='.repeat(50) + '\n\n';

// // //     data.forEach(account => {
// // //       pdfContent += `Account No: ${account.accountNo}\n`;
// // //       pdfContent += `Holder Name: ${account.holderName}\n`;
// // //       pdfContent += `Current Balance: $${account.currentBalance.toFixed(2)}\n`;
      
// // //       if (account.loans.length === 0) {
// // //         pdfContent += 'Active Loans: None\n';
// // //       } else {
// // //         pdfContent += 'Active Loans:\n';
// // //         account.loans.forEach(loan => {
// // //           pdfContent += `  - ${loan.loanType}: $${loan.outstandingAmount.toFixed(2)} (Due: ${loan.dueDate})\n`;
// // //         });
// // //       }
// // //       pdfContent += '\n' + '-'.repeat(30) + '\n\n';
// // //     });

// // //     res.setHeader('Content-Type', 'application/pdf');
// // //     res.setHeader('Content-Disposition', `attachment; filename="loan-report-${Date.now()}.pdf"`);
// // //     res.send(pdfContent);
// // //   }

// // //   static async checkSavingAccountLoans(req, res) {
// // //     const { accountNo } = req.params;
    
// // //     if (!accountNo) {
// // //       return res.status(400).json({
// // //         success: false,
// // //         message: 'Account number is required'
// // //       });
// // //     }

// // //     const conn = await getConnection();
// // //     try {
// // //       // Check if this saving account has a linked current account
// // //       const currentAccountQuery = `
// // //         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS
// // //         FROM CURRENT_ACCOUNTS CA
// // //         WHERE CA.LINKED_SAVING_ACCOUNT = ?
// // //       `;
      
// // //       const currentAccountResult = await conn.query(currentAccountQuery, [accountNo]);
      
// // //       if (currentAccountResult.length === 0) {
// // //         // No linked current account - allow cheque issuance
// // //         return res.json({
// // //           success: true,
// // //           data: {
// // //             hasLinkedCurrentAccount: false,
// // //             canIssueCheque: true,
// // //             message: 'No linked current account found - cheque issuance allowed'
// // //           }
// // //         });
// // //       }

// // //       const currentAccount = currentAccountResult[0];
      
// // //       // Get loans for the current account
// // //       const loansQuery = `
// // //         SELECT LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, INTEREST_RATE, DUE_DATE
// // //         FROM LOANS 
// // //         WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
// // //       `;
      
// // //       const loansResult = await conn.query(loansQuery, [currentAccount.ACCOUNT_NO]);
      
// // //       const totalOutstanding = loansResult.reduce((sum, loan) => 
// // //         sum + parseFloat(loan.OUTSTANDING_AMOUNT), 0
// // //       );

// // //       const canIssueCheque = currentAccount.CURRENT_BALANCE >= 0 && loansResult.length === 0;

// // //       res.json({
// // //         success: true,
// // //         data: {
// // //           hasLinkedCurrentAccount: true,
// // //           currentAccount: {
// // //             accountNo: currentAccount.ACCOUNT_NO,
// // //             holderName: currentAccount.HOLDER_NAME,
// // //             currentBalance: parseFloat(currentAccount.CURRENT_BALANCE),
// // //             status: currentAccount.STATUS
// // //           },
// // //           loans: loansResult.map(loan => ({
// // //             loanType: loan.LOAN_TYPE,
// // //             loanAmount: parseFloat(loan.LOAN_AMOUNT),
// // //             outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT),
// // //             interestRate: parseFloat(loan.INTEREST_RATE),
// // //             dueDate: loan.DUE_DATE
// // //           })),
// // //           summary: {
// // //             totalOutstanding,
// // //             hasActiveLoans: loansResult.length > 0,
// // //             isBalanceNegative: currentAccount.CURRENT_BALANCE < 0,
// // //             canIssueCheque
// // //           }
// // //         }
// // //       });

// // //     } catch (error) {
// // //       console.error('Check saving account loans error:', error);
// // //       res.status(500).json({
// // //         success: false,
// // //         message: 'Failed to check account loan status'
// // //       });
// // //     } finally {
// // //       try { await conn.close(); } catch {}
// // //     }
// // //   }
// // // }

// // // module.exports = LoanController;


// // // backend/controllers/loanController.js
// // const { getConnection } = require('../config/db2.js');
// // const PDFDocument = require('pdfkit');

// // class LoanController {
// //   static async getAccountLoans(req, res) {
// //     const { accountNo } = req.params;
    
// //     if (!accountNo) {
// //       return res.status(400).json({
// //         success: false,
// //         message: 'Account number is required'
// //       });
// //     }

// //     const conn = await getConnection();
// //     try {
// //       // Get current account details
// //       const accountQuery = `
// //         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS, 
// //                CA.LINKED_SAVING_ACCOUNT, CA.OVERDRAFT_LIMIT,
// //                A.CURRENT_BALANCE as SAVING_BALANCE
// //         FROM CURRENT_ACCOUNTS CA
// //         LEFT JOIN ACCOUNTS A ON CA.LINKED_SAVING_ACCOUNT = A.ACCOUNT_NO
// //         WHERE CA.ACCOUNT_NO = ?
// //       `;
      
// //       const accountResult = await conn.query(accountQuery, [accountNo]);
      
// //       if (accountResult.length === 0) {
// //         return res.status(404).json({
// //           success: false,
// //           message: 'Current account not found'
// //         });
// //       }

// //       const account = accountResult[0];

// //       // Get all loans for this account
// //       const loansQuery = `
// //         SELECT LOAN_ID, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, 
// //                INTEREST_RATE, DISBURSEMENT_DATE, DUE_DATE, STATUS
// //         FROM LOANS 
// //         WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
// //         ORDER BY DISBURSEMENT_DATE DESC
// //       `;
      
// //       const loansResult = await conn.query(loansQuery, [accountNo]);
      
// //       // Calculate total outstanding
// //       const totalOutstanding = loansResult.reduce((sum, loan) => 
// //         sum + parseFloat(loan.OUTSTANDING_AMOUNT), 0
// //       );

// //       res.json({
// //         success: true,
// //         data: {
// //           account: {
// //             accountNo: account.ACCOUNT_NO,
// //             holderName: account.HOLDER_NAME,
// //             currentBalance: parseFloat(account.CURRENT_BALANCE),
// //             status: account.STATUS,
// //             linkedSavingAccount: account.LINKED_SAVING_ACCOUNT,
// //             savingBalance: parseFloat(account.SAVING_BALANCE || 0),
// //             overdraftLimit: parseFloat(account.OVERDRAFT_LIMIT)
// //           },
// //           loans: loansResult.map(loan => ({
// //             loanId: loan.LOAN_ID,
// //             loanType: loan.LOAN_TYPE,
// //             loanAmount: parseFloat(loan.LOAN_AMOUNT),
// //             outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT),
// //             interestRate: parseFloat(loan.INTEREST_RATE),
// //             disbursementDate: loan.DISBURSEMENT_DATE,
// //             dueDate: loan.DUE_DATE,
// //             status: loan.STATUS
// //           })),
// //           summary: {
// //             totalOutstanding,
// //             hasActiveLoans: loansResult.length > 0,
// //             isBalanceNegative: parseFloat(account.CURRENT_BALANCE) < 0,
// //             canIssueCheque: parseFloat(account.CURRENT_BALANCE) >= 0 && loansResult.length === 0
// //           }
// //         }
// //       });

// //     } catch (error) {
// //       console.error('Get account loans error:', error);
// //       res.status(500).json({
// //         success: false,
// //         message: 'Failed to fetch account loan details'
// //       });
// //     } finally {
// //       try { await conn.close(); } catch {}
// //     }
// //   }

// //   static async generateLoanReport(req, res) {
// //     const { accountNo, format = 'json' } = req.query;

// //     const conn = await getConnection();
// //     try {
// //       let query = `
// //         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, 
// //                L.LOAN_TYPE, L.LOAN_AMOUNT, L.OUTSTANDING_AMOUNT,
// //                L.INTEREST_RATE, L.DISBURSEMENT_DATE, L.DUE_DATE
// //         FROM CURRENT_ACCOUNTS CA
// //         LEFT JOIN LOANS L ON CA.ACCOUNT_NO = L.ACCOUNT_NO AND L.STATUS = 'ACTIVE'
// //         WHERE 1=1
// //       `;
      
// //       const params = [];
      
// //       if (accountNo) {
// //         query += ' AND CA.ACCOUNT_NO = ?';
// //         params.push(accountNo);
// //       }

// //       query += ' ORDER BY CA.ACCOUNT_NO, L.LOAN_TYPE';

// //       const result = await conn.query(query, params);

// //       // Group by account
// //       const reportData = {};
// //       result.forEach(row => {
// //         const accountNo = row.ACCOUNT_NO;
// //         if (!reportData[accountNo]) {
// //           reportData[accountNo] = {
// //             accountNo: accountNo,
// //             holderName: row.HOLDER_NAME,
// //             currentBalance: parseFloat(row.CURRENT_BALANCE),
// //             loans: []
// //           };
// //         }
        
// //         if (row.LOAN_TYPE) {
// //           reportData[accountNo].loans.push({
// //             loanType: row.LOAN_TYPE,
// //             loanAmount: parseFloat(row.LOAN_AMOUNT),
// //             outstandingAmount: parseFloat(row.OUTSTANDING_AMOUNT),
// //             interestRate: parseFloat(row.INTEREST_RATE),
// //             disbursementDate: row.DISBURSEMENT_DATE,
// //             dueDate: row.DUE_DATE
// //           });
// //         }
// //       });

// //       const data = Object.values(reportData);

// //       // Generate report based on format
// //       if (format === 'csv') {
// //         return LoanController.generateCSVReport(res, data);
// //       } else if (format === 'pdf') {
// //         return LoanController.generatePDFReport(res, data, accountNo);
// //       } else {
// //         // Default to JSON
// //         return res.json({
// //           success: true,
// //           data: data,
// //           generatedAt: new Date().toISOString()
// //         });
// //       }

// //     } catch (error) {
// //       console.error('Generate loan report error:', error);
// //       res.status(500).json({
// //         success: false,
// //         message: 'Failed to generate loan report'
// //       });
// //     } finally {
// //       try { await conn.close(); } catch {}
// //     }
// //   }

// //   static generateCSVReport(res, data) {
// //     try {
// //       let csv = 'Account No,Holder Name,Current Balance,Loan Type,Loan Amount,Outstanding Amount,Interest Rate,Due Date\n';
      
// //       data.forEach(account => {
// //         if (account.loans.length === 0) {
// //           csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},No Active Loans,0,0,0,N/A\n`;
// //         } else {
// //           account.loans.forEach(loan => {
// //             csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},"${loan.loanType}",${loan.loanAmount},${loan.outstandingAmount},${loan.interestRate},"${loan.dueDate}"\n`;
// //           });
// //         }
// //       });

// //       res.setHeader('Content-Type', 'text/csv');
// //       res.setHeader('Content-Disposition', `attachment; filename="loan-report-${Date.now()}.csv"`);
// //       res.send(csv);
// //     } catch (error) {
// //       console.error('CSV generation error:', error);
// //       res.status(500).json({
// //         success: false,
// //         message: 'Failed to generate CSV report'
// //       });
// //     }
// //   }

// //   // static generatePDFReport(res, data, accountNo) {
// //   //   try {
// //   //     // Simple text-based PDF simulation
// //   //     let pdfContent = `LOAN REPORT\nGenerated: ${new Date().toLocaleString()}\n\n`;
// //   //     console.log('Generating PDF report for accountNo:', accountNo);
// //   //     console.log("Pdf content before accountNo check:", pdfContent);
// //   //     if (accountNo) {

// //   //       pdfContent += `Account: ${accountNo}\n`;
// //   //     }
      
// //   //     pdfContent += '='.repeat(50) + '\n\n';

// //   //     data.forEach(account => {
// //   //       pdfContent += `Account No: ${account.accountNo}\n`;
// //   //       pdfContent += `Holder Name: ${account.holderName}\n`;
// //   //       pdfContent += `Current Balance: $${account.currentBalance.toFixed(2)}\n`;
        
// //   //       if (account.loans.length === 0) {
// //   //         pdfContent += 'Active Loans: None\n';
// //   //       } else {
// //   //         pdfContent += 'Active Loans:\n';
// //   //         account.loans.forEach(loan => {
// //   //           pdfContent += `  - ${loan.loanType}: $${loan.outstandingAmount.toFixed(2)} (Due: ${loan.dueDate})\n`;
// //   //         });
// //   //       }
// //   //       pdfContent += '\n' + '-'.repeat(30) + '\n\n';
// //   //     });

// //   //     res.setHeader('Content-Type', 'application/pdf');
// //   //     res.setHeader('Content-Disposition', `attachment; filename="loan-report-${Date.now()}.pdf"`);
// //   //     console.log("Final PDF content:", pdfContent);
// //   //     res.send(pdfContent);
// //   //   } catch (error) {
// //   //     console.error('PDF generation error:', error);
// //   //     res.status(500).json({
// //   //       success: false,
// //   //       message: 'Failed to generate PDF report'
// //   //     });
// //   //   }
// //   // }

// //   // Add at the top of loanController.js


// // // Then update the generatePDFReport method:
// // // static generatePDFReport(res, data, accountNo) {
// // //   try {
// // //     // Create a PDF document
// // //     const doc = new PDFDocument();
    
// // //     // Set response headers
// // //     res.setHeader('Content-Type', 'application/pdf');
// // //     res.setHeader('Content-Disposition', `attachment; filename="loan-report-${accountNo || 'all'}-${Date.now()}.pdf"`);
    
// // //     // Pipe the PDF to the response
// // //     doc.pipe(res);
    
// // //     // Add content to the PDF
// // //     doc.fontSize(20).text('LOAN REPORT', { align: 'center' });
// // //     doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    
// // //     if (accountNo) {
// // //       doc.text(`Account: ${accountNo}`);
// // //     }
    
// // //     doc.moveDown();
// // //     doc.text('='.repeat(50));
// // //     doc.moveDown();

// // //     data.forEach((account, index) => {
// // //       doc.fontSize(14).text(`Account No: ${account.accountNo}`);
// // //       doc.fontSize(12).text(`Holder Name: ${account.holderName}`);
// // //       doc.text(`Current Balance: $${account.currentBalance.toFixed(2)}`);
      
// // //       if (account.loans.length === 0) {
// // //         doc.text('Active Loans: None');
// // //       } else {
// // //         doc.text('Active Loans:');
// // //         account.loans.forEach(loan => {
// // //           doc.text(`  • ${loan.loanType}: $${loan.outstandingAmount.toFixed(2)} (Due: ${loan.dueDate}, Rate: ${loan.interestRate}%)`, {
// // //             indent: 20
// // //           });
// // //         });
// // //       }
      
// // //       // Don't add separator after last account
// // //       if (index < data.length - 1) {
// // //         doc.moveDown();
// // //         doc.text('-'.repeat(30));
// // //         doc.moveDown();
// // //       }
// // //     });

// // //     // Finalize the PDF
// // //     doc.end();
    
// // //   } catch (error) {
// // //     console.error('PDF generation error:', error);
// // //     res.status(500).json({
// // //       success: false,
// // //       message: 'Failed to generate PDF report'
// // //     });
// // //   }
// // // }

// // static generatePDFReport(res, data, accountNo) {
// //     try {
// //       // Simple text-based report - but we'll send it as plain text, not PDF
// //       let reportContent = `LOAN REPORT\nGenerated: ${new Date().toLocaleString()}\n\n`;
      
// //       if (accountNo) {
// //         reportContent += `Account: ${accountNo}\n`;
// //       }
      
// //       reportContent += '='.repeat(50) + '\n\n';

// //       data.forEach(account => {
// //         reportContent += `Account No: ${account.accountNo}\n`;
// //         reportContent += `Holder Name: ${account.holderName}\n`;
// //         reportContent += `Current Balance: $${account.currentBalance.toFixed(2)}\n`;
        
// //         if (account.loans.length === 0) {
// //           reportContent += 'Active Loans: None\n';
// //         } else {
// //           reportContent += 'Active Loans:\n';
// //           account.loans.forEach(loan => {
// //             reportContent += `  - ${loan.loanType}: $${loan.outstandingAmount.toFixed(2)} (Due: ${loan.dueDate})\n`;
// //           });
// //         }
// //         reportContent += '\n' + '-'.repeat(30) + '\n\n';
// //       });

// //       // Send as plain text instead of pretending it's PDF
// //       res.setHeader('Content-Type', 'text/plain');
// //       res.setHeader('Content-Disposition', `attachment; filename="loan-report-${accountNo || 'all'}-${Date.now()}.txt"`);
// //       res.send(reportContent);
// //     } catch (error) {
// //       console.error('PDF generation error:', error);
// //       res.status(500).json({
// //         success: false,
// //         message: 'Failed to generate report'
// //       });
// //     }
// //   }


// //   static async checkSavingAccountLoans(req, res) {
// //     const { accountNo } = req.params;
    
// //     if (!accountNo) {
// //       return res.status(400).json({
// //         success: false,
// //         message: 'Account number is required'
// //       });
// //     }

// //     const conn = await getConnection();
// //     try {
// //       // Check if this saving account has a linked current account
// //       const currentAccountQuery = `
// //         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS
// //         FROM CURRENT_ACCOUNTS CA
// //         WHERE CA.LINKED_SAVING_ACCOUNT = ?
// //       `;
      
// //       const currentAccountResult = await conn.query(currentAccountQuery, [accountNo]);
      
// //       if (currentAccountResult.length === 0) {
// //         // No linked current account - allow cheque issuance
// //         return res.json({
// //           success: true,
// //           data: {
// //             hasLinkedCurrentAccount: false,
// //             canIssueCheque: true,
// //             message: 'No linked current account found - cheque issuance allowed'
// //           }
// //         });
// //       }

// //       const currentAccount = currentAccountResult[0];
      
// //       // Get loans for the current account
// //       const loansQuery = `
// //         SELECT LOAN_ID, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, INTEREST_RATE, DUE_DATE
// //         FROM LOANS 
// //         WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
// //       `;
      
// //       const loansResult = await conn.query(loansQuery, [currentAccount.ACCOUNT_NO]);
      
// //       const totalOutstanding = loansResult.reduce((sum, loan) => 
// //         sum + parseFloat(loan.OUTSTANDING_AMOUNT), 0
// //       );

// //       const canIssueCheque = parseFloat(currentAccount.CURRENT_BALANCE) >= 0 && loansResult.length === 0;

// //       res.json({
// //         success: true,
// //         data: {
// //           hasLinkedCurrentAccount: true,
// //           currentAccount: {
// //             accountNo: currentAccount.ACCOUNT_NO,
// //             holderName: currentAccount.HOLDER_NAME,
// //             currentBalance: parseFloat(currentAccount.CURRENT_BALANCE),
// //             status: currentAccount.STATUS
// //           },
// //           loans: loansResult.map(loan => ({
// //             loanId: loan.LOAN_ID,
// //             loanType: loan.LOAN_TYPE,
// //             loanAmount: parseFloat(loan.LOAN_AMOUNT),
// //             outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT),
// //             interestRate: parseFloat(loan.INTEREST_RATE),
// //             dueDate: loan.DUE_DATE
// //           })),
// //           summary: {
// //             totalOutstanding,
// //             hasActiveLoans: loansResult.length > 0,
// //             isBalanceNegative: parseFloat(currentAccount.CURRENT_BALANCE) < 0,
// //             canIssueCheque
// //           }
// //         }
// //       });

// //     } catch (error) {
// //       console.error('Check saving account loans error:', error);
// //       res.status(500).json({
// //         success: false,
// //         message: 'Failed to check account loan status'
// //       });
// //     } finally {
// //       try { await conn.close(); } catch {}
// //     }
// //   }
// // }

// // module.exports = LoanController;




// // backend/controllers/loanController.js
// const { getConnection } = require('../config/db2.js');

// class LoanController {
//   static async getAccountLoans(req, res) {
//     const { accountNo } = req.params;
    
//     if (!accountNo) {
//       return res.status(400).json({
//         success: false,
//         message: 'Account number is required'
//       });
//     }

//     const conn = await getConnection();
//     try {
//       // Get current account details
//       const accountQuery = `
//         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS, 
//                CA.LINKED_SAVING_ACCOUNT, CA.OVERDRAFT_LIMIT,
//                A.CURRENT_BALANCE as SAVING_BALANCE
//         FROM CURRENT_ACCOUNTS CA
//         LEFT JOIN ACCOUNTS A ON CA.LINKED_SAVING_ACCOUNT = A.ACCOUNT_NO
//         WHERE CA.ACCOUNT_NO = ?
//       `;
      
//       const accountResult = await conn.query(accountQuery, [accountNo]);
      
//       if (accountResult.length === 0) {
//         return res.status(404).json({
//           success: false,
//           message: 'Current account not found'
//         });
//       }

//       const account = accountResult[0];

//       // Get all loans for this account
//       const loansQuery = `
//         SELECT LOAN_ID, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, 
//                INTEREST_RATE, DISBURSEMENT_DATE, DUE_DATE, STATUS
//         FROM LOANS 
//         WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
//         ORDER BY DISBURSEMENT_DATE DESC
//       `;
      
//       const loansResult = await conn.query(loansQuery, [accountNo]);
      
//       // Calculate total outstanding
//       const totalOutstanding = loansResult.reduce((sum, loan) => 
//         sum + parseFloat(loan.OUTSTANDING_AMOUNT || 0), 0
//       );

//       res.json({
//         success: true,
//         data: {
//           account: {
//             accountNo: account.ACCOUNT_NO,
//             holderName: account.HOLDER_NAME,
//             currentBalance: parseFloat(account.CURRENT_BALANCE || 0),
//             status: account.STATUS,
//             linkedSavingAccount: account.LINKED_SAVING_ACCOUNT,
//             savingBalance: parseFloat(account.SAVING_BALANCE || 0),
//             overdraftLimit: parseFloat(account.OVERDRAFT_LIMIT || 0)
//           },
//           loans: loansResult.map(loan => ({
//             loanId: loan.LOAN_ID,
//             loanType: loan.LOAN_TYPE,
//             loanAmount: parseFloat(loan.LOAN_AMOUNT || 0),
//             outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT || 0),
//             interestRate: parseFloat(loan.INTEREST_RATE || 0),
//             disbursementDate: loan.DISBURSEMENT_DATE,
//             dueDate: loan.DUE_DATE,
//             status: loan.STATUS
//           })),
//           summary: {
//             totalOutstanding,
//             hasActiveLoans: loansResult.length > 0,
//             isBalanceNegative: parseFloat(account.CURRENT_BALANCE || 0) < 0,
//             canIssueCheque: parseFloat(account.CURRENT_BALANCE || 0) >= 0 && loansResult.length === 0
//           }
//         }
//       });

//     } catch (error) {
//       console.error('Get account loans error:', error);
//       res.status(500).json({
//         success: false,
//         message: 'Failed to fetch account loan details'
//       });
//     } finally {
//       try { await conn.close(); } catch {}
//     }
//   }

//   static async generateLoanReport(req, res) {
//     const { accountNo, format = 'json' } = req.query;

//     console.log('Generating loan report:', { accountNo, format });

//     const conn = await getConnection();
//     try {
//       let query = `
//         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, 
//                L.LOAN_TYPE, L.LOAN_AMOUNT, L.OUTSTANDING_AMOUNT,
//                L.INTEREST_RATE, L.DISBURSEMENT_DATE, L.DUE_DATE
//         FROM CURRENT_ACCOUNTS CA
//         LEFT JOIN LOANS L ON CA.ACCOUNT_NO = L.ACCOUNT_NO AND L.STATUS = 'ACTIVE'
//         WHERE 1=1
//       `;
      
//       const params = [];
      
//       if (accountNo) {
//         query += ' AND CA.ACCOUNT_NO = ?';
//         params.push(accountNo);
//       }

//       query += ' ORDER BY CA.ACCOUNT_NO, L.LOAN_TYPE';

//       console.log('Executing query:', query, 'Params:', params);

//       const result = await conn.query(query, params);

//       console.log('Query result length:', result.length);

//       // Group by account
//       const reportData = {};
//       result.forEach(row => {
//         const accountNo = row.ACCOUNT_NO;
//         if (!reportData[accountNo]) {
//           reportData[accountNo] = {
//             accountNo: accountNo,
//             holderName: row.HOLDER_NAME,
//             currentBalance: parseFloat(row.CURRENT_BALANCE || 0),
//             loans: []
//           };
//         }
        
//         if (row.LOAN_TYPE) {
//           reportData[accountNo].loans.push({
//             loanType: row.LOAN_TYPE,
//             loanAmount: parseFloat(row.LOAN_AMOUNT || 0),
//             outstandingAmount: parseFloat(row.OUTSTANDING_AMOUNT || 0),
//             interestRate: parseFloat(row.INTEREST_RATE || 0),
//             disbursementDate: row.DISBURSEMENT_DATE,
//             dueDate: row.DUE_DATE
//           });
//         }
//       });

//       const data = Object.values(reportData);

//       console.log('Processed data:', data);

//       // Generate report based on format
//       if (format === 'csv') {
//         return this.generateCSVReport(res, data, accountNo);
//       } else if (format === 'pdf') {
//         return this.generatePDFReport(res, data, accountNo);
//       } else {
//         // Default to JSON
//         return res.json({
//           success: true,
//           data: data,
//           generatedAt: new Date().toISOString()
//         });
//       }

//     } catch (error) {
//       console.error('Generate loan report error:', error);
//       res.status(500).json({
//         success: false,
//         message: 'Failed to generate loan report: ' + error.message
//       });
//     } finally {
//       try { await conn.close(); } catch {}
//     }
//   }

//   static generateCSVReport(res, data, accountNo) {
//     try {
//       console.log('Generating CSV report for data:', data);
      
//       let csv = 'Account No,Holder Name,Current Balance,Loan Type,Loan Amount,Outstanding Amount,Interest Rate,Due Date\n';
      
//       data.forEach(account => {
//         if (!account.loans || account.loans.length === 0) {
//           csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},"No Active Loans",0,0,0,"N/A"\n`;
//         } else {
//           account.loans.forEach(loan => {
//             csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},"${loan.loanType}",${loan.loanAmount},${loan.outstandingAmount},${loan.interestRate},"${loan.dueDate}"\n`;
//           });
//         }
//       });

//       console.log('CSV content generated, length:', csv.length);

//       res.setHeader('Content-Type', 'text/csv');
//       res.setHeader('Content-Disposition', `attachment; filename="loan-report-${accountNo || 'all'}-${Date.now()}.csv"`);
//       res.send(csv);
      
//       console.log('CSV report sent successfully');
//     } catch (error) {
//       console.error('CSV generation error:', error);
//       res.status(500).json({
//         success: false,
//         message: 'Failed to generate CSV report: ' + error.message
//       });
//     }
//   }

//   static generatePDFReport(res, data, accountNo) {
//     try {
//       console.log('Generating PDF report for data:', data);
      
//       // Simple text-based report - send as plain text for now
//       let reportContent = `LOAN REPORT\nGenerated: ${new Date().toLocaleString()}\n\n`;
      
//       if (accountNo) {
//         reportContent += `Account: ${accountNo}\n`;
//       }
      
//       reportContent += '='.repeat(50) + '\n\n';

//       if (!data || data.length === 0) {
//         reportContent += 'No data found for the specified criteria.\n';
//       } else {
//         data.forEach((account, index) => {
//           reportContent += `Account No: ${account.accountNo || 'N/A'}\n`;
//           reportContent += `Holder Name: ${account.holderName || 'N/A'}\n`;
//           reportContent += `Current Balance: $${(account.currentBalance || 0).toFixed(2)}\n`;
          
//           if (!account.loans || account.loans.length === 0) {
//             reportContent += 'Active Loans: None\n';
//           } else {
//             reportContent += 'Active Loans:\n';
//             account.loans.forEach(loan => {
//               reportContent += `  - ${loan.loanType || 'Unknown'}: $${(loan.outstandingAmount || 0).toFixed(2)} (Due: ${loan.dueDate || 'N/A'}, Rate: ${loan.interestRate || 0}%)\n`;
//             });
//           }
          
//           // Don't add separator after last account
//           if (index < data.length - 1) {
//             reportContent += '\n' + '-'.repeat(30) + '\n\n';
//           }
//         });
//       }

//       console.log('PDF content generated, length:', reportContent.length);

//       // Send as plain text instead of PDF to avoid compatibility issues
//       res.setHeader('Content-Type', 'text/plain');
//       res.setHeader('Content-Disposition', `attachment; filename="loan-report-${accountNo || 'all'}-${Date.now()}.txt"`);
//       res.send(reportContent);
      
//       console.log('PDF report sent successfully as text');
//     } catch (error) {
//       console.error('PDF generation error:', error);
//       res.status(500).json({
//         success: false,
//         message: 'Failed to generate PDF report: ' + error.message
//       });
//     }
//   }

//   static async checkSavingAccountLoans(req, res) {
//     const { accountNo } = req.params;
    
//     if (!accountNo) {
//       return res.status(400).json({
//         success: false,
//         message: 'Account number is required'
//       });
//     }

//     console.log('Checking saving account loans for:', accountNo);

//     const conn = await getConnection();
//     try {
//       // Check if this saving account has a linked current account
//       const currentAccountQuery = `
//         SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS
//         FROM CURRENT_ACCOUNTS CA
//         WHERE CA.LINKED_SAVING_ACCOUNT = ?
//       `;
      
//       const currentAccountResult = await conn.query(currentAccountQuery, [accountNo]);
      
//       if (currentAccountResult.length === 0) {
//         // No linked current account - allow cheque issuance
//         console.log('No linked current account found for:', accountNo);
//         return res.json({
//           success: true,
//           data: {
//             hasLinkedCurrentAccount: false,
//             canIssueCheque: true,
//             message: 'No linked current account found - cheque issuance allowed'
//           }
//         });
//       }

//       const currentAccount = currentAccountResult[0];
//       console.log('Found linked current account:', currentAccount.ACCOUNT_NO);
      
//       // Get loans for the current account
//       const loansQuery = `
//         SELECT LOAN_ID, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, INTEREST_RATE, DUE_DATE
//         FROM LOANS 
//         WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
//       `;
      
//       const loansResult = await conn.query(loansQuery, [currentAccount.ACCOUNT_NO]);
      
//       console.log('Found loans:', loansResult.length);

//       const totalOutstanding = loansResult.reduce((sum, loan) => 
//         sum + parseFloat(loan.OUTSTANDING_AMOUNT || 0), 0
//       );

//       const canIssueCheque = parseFloat(currentAccount.CURRENT_BALANCE || 0) >= 0 && loansResult.length === 0;

//       console.log('Can issue cheque:', canIssueCheque, 'Balance:', currentAccount.CURRENT_BALANCE, 'Loans count:', loansResult.length);

//       res.json({
//         success: true,
//         data: {
//           hasLinkedCurrentAccount: true,
//           currentAccount: {
//             accountNo: currentAccount.ACCOUNT_NO,
//             holderName: currentAccount.HOLDER_NAME,
//             currentBalance: parseFloat(currentAccount.CURRENT_BALANCE || 0),
//             status: currentAccount.STATUS
//           },
//           loans: loansResult.map(loan => ({
//             loanId: loan.LOAN_ID,
//             loanType: loan.LOAN_TYPE,
//             loanAmount: parseFloat(loan.LOAN_AMOUNT || 0),
//             outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT || 0),
//             interestRate: parseFloat(loan.INTEREST_RATE || 0),
//             dueDate: loan.DUE_DATE
//           })),
//           summary: {
//             totalOutstanding,
//             hasActiveLoans: loansResult.length > 0,
//             isBalanceNegative: parseFloat(currentAccount.CURRENT_BALANCE || 0) < 0,
//             canIssueCheque
//           }
//         }
//       });

//     } catch (error) {
//       console.error('Check saving account loans error:', error);
//       res.status(500).json({
//         success: false,
//         message: 'Failed to check account loan status: ' + error.message
//       });
//     } finally {
//       try { await conn.close(); } catch {}
//     }
//   }
// }

// module.exports = LoanController;




// backend/controllers/loanController.js
const { getConnection } = require('../config/db2.js');
const PDFDocument = require('pdfkit');


class LoanController {
  static async getAccountLoans(req, res) {
    const { accountNo } = req.params;
    
    if (!accountNo) {
      return res.status(400).json({
        success: false,
        message: 'Account number is required'
      });
    }

    const conn = await getConnection();
    try {
      // Get current account details
      const accountQuery = `
        SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS, 
               CA.LINKED_SAVING_ACCOUNT, CA.OVERDRAFT_LIMIT,
               A.CURRENT_BALANCE as SAVING_BALANCE
        FROM CURRENT_ACCOUNTS CA
        LEFT JOIN ACCOUNTS A ON CA.LINKED_SAVING_ACCOUNT = A.ACCOUNT_NO
        WHERE CA.ACCOUNT_NO = ?
      `;
      
      const accountResult = await conn.query(accountQuery, [accountNo]);
      
      if (accountResult.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Current account not found'
        });
      }

      const account = accountResult[0];

      // Get all loans for this account
      const loansQuery = `
        SELECT LOAN_ID, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, 
               INTEREST_RATE, DISBURSEMENT_DATE, DUE_DATE, STATUS
        FROM LOANS 
        WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
        ORDER BY DISBURSEMENT_DATE DESC
      `;
      
      const loansResult = await conn.query(loansQuery, [accountNo]);
      
      // Calculate total outstanding
      const totalOutstanding = loansResult.reduce((sum, loan) => 
        sum + parseFloat(loan.OUTSTANDING_AMOUNT || 0), 0
      );

      res.json({
        success: true,
        data: {
          account: {
            accountNo: account.ACCOUNT_NO,
            holderName: account.HOLDER_NAME,
            currentBalance: parseFloat(account.CURRENT_BALANCE || 0),
            status: account.STATUS,
            linkedSavingAccount: account.LINKED_SAVING_ACCOUNT,
            savingBalance: parseFloat(account.SAVING_BALANCE || 0),
            overdraftLimit: parseFloat(account.OVERDRAFT_LIMIT || 0)
          },
          loans: loansResult.map(loan => ({
            loanId: loan.LOAN_ID,
            loanType: loan.LOAN_TYPE,
            loanAmount: parseFloat(loan.LOAN_AMOUNT || 0),
            outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT || 0),
            interestRate: parseFloat(loan.INTEREST_RATE || 0),
            disbursementDate: loan.DISBURSEMENT_DATE,
            dueDate: loan.DUE_DATE,
            status: loan.STATUS
          })),
          summary: {
            totalOutstanding,
            hasActiveLoans: loansResult.length > 0,
            isBalanceNegative: parseFloat(account.CURRENT_BALANCE || 0) < 0,
            canIssueCheque: parseFloat(account.CURRENT_BALANCE || 0) >= 0 && loansResult.length === 0
          }
        }
      });

    } catch (error) {
      console.error('Get account loans error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch account loan details'
      });
    } finally {
      try { await conn.close(); } catch {}
    }
  }

  static async generateLoanReport(req, res) {
    const { accountNo, format = 'json' } = req.query;

    console.log('Generating loan report:', { accountNo, format });

    const conn = await getConnection();
    try {
      let query = `
        SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, 
               L.LOAN_TYPE, L.LOAN_AMOUNT, L.OUTSTANDING_AMOUNT,
               L.INTEREST_RATE, L.DISBURSEMENT_DATE, L.DUE_DATE
        FROM CURRENT_ACCOUNTS CA
        LEFT JOIN LOANS L ON CA.ACCOUNT_NO = L.ACCOUNT_NO AND L.STATUS = 'ACTIVE'
        WHERE 1=1
      `;
      
      const params = [];
      
      if (accountNo) {
        query += ' AND CA.ACCOUNT_NO = ?';
        params.push(accountNo);
      }

      query += ' ORDER BY CA.ACCOUNT_NO, L.LOAN_TYPE';

      console.log('Executing query:', query, 'Params:', params);

      const result = await conn.query(query, params);

      console.log('Query result length:', result.length);

      // Group by account
      const reportData = {};
      result.forEach(row => {
        const accountNo = row.ACCOUNT_NO;
        if (!reportData[accountNo]) {
          reportData[accountNo] = {
            accountNo: accountNo,
            holderName: row.HOLDER_NAME,
            currentBalance: parseFloat(row.CURRENT_BALANCE || 0),
            loans: []
          };
        }
        
        if (row.LOAN_TYPE) {
          reportData[accountNo].loans.push({
            loanType: row.LOAN_TYPE,
            loanAmount: parseFloat(row.LOAN_AMOUNT || 0),
            outstandingAmount: parseFloat(row.OUTSTANDING_AMOUNT || 0),
            interestRate: parseFloat(row.INTEREST_RATE || 0),
            disbursementDate: row.DISBURSEMENT_DATE,
            dueDate: row.DUE_DATE
          });
        }
      });

      const data = Object.values(reportData);

      console.log('Processed data:', data);

      // Generate report based on format - FIXED: Call methods directly
      if (format === 'csv') {
        return LoanController._generateCSVReport(res, data, accountNo);
      } else if (format === 'pdf') {
        return LoanController._generatePDFReport(res, data, accountNo);
      } else {
        // Default to JSON
        return res.json({
          success: true,
          data: data,
          generatedAt: new Date().toISOString()
        });
      }

    } catch (error) {
      console.error('Generate loan report error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate loan report: ' + error.message
      });
    } finally {
      try { await conn.close(); } catch {}
    }
  }

  static _generateCSVReport(res, data, accountNo) {
    try {
      console.log('Generating CSV report for data:', data);
      
      let csv = 'Account No,Holder Name,Current Balance,Loan Type,Loan Amount,Outstanding Amount,Interest Rate,Due Date\n';
      
      data.forEach(account => {
        if (!account.loans || account.loans.length === 0) {
          csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},"No Active Loans",0,0,0,"N/A"\n`;
        } else {
          account.loans.forEach(loan => {
            csv += `"${account.accountNo}","${account.holderName}",${account.currentBalance},"${loan.loanType}",${loan.loanAmount},${loan.outstandingAmount},${loan.interestRate},"${loan.dueDate}"\n`;
          });
        }
      });

      console.log('CSV content generated, length:', csv.length);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="loan-report-${accountNo || 'all'}-${Date.now()}.csv"`);
      res.send(csv);
      
      console.log('CSV report sent successfully');
    } catch (error) {
      console.error('CSV generation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate CSV report: ' + error.message
      });
    }
  }

  // static _generatePDFReport(res, data, accountNo) {
  //   try {
  //     console.log('Generating PDF report for data:', data);
      
  //     // Simple text-based report - send as plain text for now
  //     let reportContent = `LOAN REPORT\nGenerated: ${new Date().toLocaleString()}\n\n`;
      
  //     if (accountNo) {
  //       reportContent += `Account: ${accountNo}\n`;
  //     }
      
  //     reportContent += '='.repeat(50) + '\n\n';

  //     if (!data || data.length === 0) {
  //       reportContent += 'No data found for the specified criteria.\n';
  //     } else {
  //       data.forEach((account, index) => {
  //         reportContent += `Account No: ${account.accountNo || 'N/A'}\n`;
  //         reportContent += `Holder Name: ${account.holderName || 'N/A'}\n`;
  //         reportContent += `Current Balance: $${(account.currentBalance || 0).toFixed(2)}\n`;
          
  //         if (!account.loans || account.loans.length === 0) {
  //           reportContent += 'Active Loans: None\n';
  //         } else {
  //           reportContent += 'Active Loans:\n';
  //           account.loans.forEach(loan => {
  //             reportContent += `  - ${loan.loanType || 'Unknown'}: $${(loan.outstandingAmount || 0).toFixed(2)} (Due: ${loan.dueDate || 'N/A'}, Rate: ${loan.interestRate || 0}%)\n`;
  //           });
  //         }
          
  //         // Don't add separator after last account
  //         if (index < data.length - 1) {
  //           reportContent += '\n' + '-'.repeat(30) + '\n\n';
  //         }
  //       });
  //     }

  //     console.log('PDF content generated, length:', reportContent.length);

  //     // Send as plain text instead of PDF to avoid compatibility issues
  //     res.setHeader('Content-Type', 'text/plain');
  //     res.setHeader('Content-Disposition', `attachment; filename="loan-report-${accountNo || 'all'}-${Date.now()}.txt"`);
  //     res.send(reportContent);
      
  //     console.log('PDF report sent successfully as text');
  //   } catch (error) {
  //     console.error('PDF generation error:', error);
  //     res.status(500).json({
  //       success: false,
  //       message: 'Failed to generate PDF report: ' + error.message
  //     });
  //   }
  // }


//   static _generatePDFReport(res, data, accountNo) {
//   try {
//     console.log('Generating actual PDF report for data:', data);
    
//     // Create a PDF document
//     const doc = new PDFDocument();
    
//     // Set response headers for PDF
//     res.setHeader('Content-Type', 'application/pdf');
//     res.setHeader('Content-Disposition', `attachment; filename="loan-report-${accountNo || 'all'}-${Date.now()}.pdf"`);
    
//     // Pipe the PDF to the response
//     doc.pipe(res);
    
//     // Add content to the PDF
//     doc.fontSize(20).text('LOAN REPORT', { align: 'center' });
//     doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
//     doc.moveDown();
    
//     if (accountNo) {
//       doc.text(`Account: ${accountNo}`);
//       doc.moveDown();
//     }
    
//     doc.text('='.repeat(80));
//     doc.moveDown();

//     if (!data || data.length === 0) {
//       doc.text('No data found for the specified criteria.');
//     } else {
//       data.forEach((account, index) => {
//         doc.fontSize(14).text(`Account No: ${account.accountNo || 'N/A'}`);
//         doc.fontSize(12).text(`Holder Name: ${account.holderName || 'N/A'}`);
//         doc.text(`Current Balance: $${(account.currentBalance || 0).toFixed(2)}`);
        
//         if (!account.loans || account.loans.length === 0) {
//           doc.text('Active Loans: None');
//         } else {
//           doc.text('Active Loans:');
//           account.loans.forEach((loan, loanIndex) => {
//             doc.text(`  • ${loan.loanType || 'Unknown'}: $${(loan.outstandingAmount || 0).toFixed(2)}`, {
//               indent: 20
//             });
//             doc.text(`    Due: ${loan.dueDate || 'N/A'}, Rate: ${loan.interestRate || 0}%`, {
//               indent: 20
//             });
            
//             // Add some space between loans but not after the last one
//             if (loanIndex < account.loans.length - 1) {
//               doc.moveDown(0.5);
//             }
//           });
//         }
        
//         // Don't add separator after last account
//         if (index < data.length - 1) {
//           doc.moveDown();
//           doc.text('-'.repeat(50));
//           doc.moveDown();
//         }
//       });
//     }

//     // Finalize the PDF
//     doc.end();
    
//     console.log('Actual PDF report sent successfully');
//   } catch (error) {
//     console.error('PDF generation error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to generate PDF report: ' + error.message
//     });
//   }
// }


static _generatePDFReport(res, data, accountNo) {
  try {
    console.log('Generating actual PDF report for data:', data);
    
    // Create a PDF document
    const doc = new PDFDocument();
    
    // Set response headers for PDF - FIXED: Use .pdf extension
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="loan-report-${accountNo || 'all'}-${Date.now()}.pdf"`);
    
    // Pipe the PDF to the response
    doc.pipe(res);
    
    // Add content to the PDF
    doc.fontSize(20).text('LOAN REPORT', { align: 'center' });
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown();
    
    if (accountNo) {
      doc.text(`Account: ${accountNo}`);
      doc.moveDown();
    }
    
    doc.text('='.repeat(80));
    doc.moveDown();

    if (!data || data.length === 0) {
      doc.text('No data found for the specified criteria.');
    } else {
      data.forEach((account, index) => {
        doc.fontSize(14).text(`Account No: ${account.accountNo || 'N/A'}`);
        doc.fontSize(12).text(`Holder Name: ${account.holderName || 'N/A'}`);
        
        // Color code balance (red for negative, black for positive)
        const balance = account.currentBalance || 0;
        if (balance < 0) {
          doc.fillColor('red').text(`Current Balance: $${balance.toFixed(2)}`);
          doc.fillColor('black'); // Reset to black
        } else {
          doc.text(`Current Balance: $${balance.toFixed(2)}`);
        }
        
        if (!account.loans || account.loans.length === 0) {
          doc.text('Active Loans: None');
        } else {
          doc.text('Active Loans:');
          account.loans.forEach((loan, loanIndex) => {
            doc.text(`  • ${loan.loanType || 'Unknown'}: $${(loan.outstandingAmount || 0).toFixed(2)}`, {
              indent: 20
            });
            doc.text(`    Due: ${loan.dueDate || 'N/A'}, Rate: ${loan.interestRate || 0}%`, {
              indent: 20
            });
            
            // Add some space between loans but not after the last one
            if (loanIndex < account.loans.length - 1) {
              doc.moveDown(0.5);
            }
          });
        }
        
        // Don't add separator after last account
        if (index < data.length - 1) {
          doc.moveDown();
          doc.text('-'.repeat(50));
          doc.moveDown();
        }
      });
    }

    // Finalize the PDF
    doc.end();
    
    console.log('Actual PDF report sent successfully');
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate PDF report: ' + error.message
    });
  }
}
  // static async checkSavingAccountLoans(req, res) {
  //   const { accountNo } = req.params;
    
  //   if (!accountNo) {
  //     return res.status(400).json({
  //       success: false,
  //       message: 'Account number is required'
  //     });
  //   }

  //   console.log('Checking saving account loans for:', accountNo);

  //   const conn = await getConnection();
  //   try {
  //     // Check if this saving account has a linked current account
  //     const currentAccountQuery = `
  //       SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS
  //       FROM CURRENT_ACCOUNTS CA
  //       WHERE CA.LINKED_SAVING_ACCOUNT = ?
  //     `;
      
  //     const currentAccountResult = await conn.query(currentAccountQuery, [accountNo]);
      
  //     if (currentAccountResult.length === 0) {
  //       // No linked current account - allow cheque issuance
  //       console.log('No linked current account found for:', accountNo);
  //       return res.json({
  //         success: true,
  //         data: {
  //           hasLinkedCurrentAccount: false,
  //           canIssueCheque: true,
  //           message: 'No linked current account found - cheque issuance allowed'
  //         }
  //       });
  //     }

  //     const currentAccount = currentAccountResult[0];
  //     console.log('Found linked current account:', currentAccount.ACCOUNT_NO);
      
  //     // Get loans for the current account
  //     const loansQuery = `
  //       SELECT LOAN_ID, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, INTEREST_RATE, DUE_DATE
  //       FROM LOANS 
  //       WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
  //     `;
      
  //     const loansResult = await conn.query(loansQuery, [currentAccount.ACCOUNT_NO]);
      
  //     console.log('Found loans:', loansResult.length);

  //     const totalOutstanding = loansResult.reduce((sum, loan) => 
  //       sum + parseFloat(loan.OUTSTANDING_AMOUNT || 0), 0
  //     );

  //     const canIssueCheque = parseFloat(currentAccount.CURRENT_BALANCE || 0) >= 0 && loansResult.length === 0;

  //     console.log('Can issue cheque:', canIssueCheque, 'Balance:', currentAccount.CURRENT_BALANCE, 'Loans count:', loansResult.length);

  //     res.json({
  //       success: true,
  //       data: {
  //         hasLinkedCurrentAccount: true,
  //         currentAccount: {
  //           accountNo: currentAccount.ACCOUNT_NO,
  //           holderName: currentAccount.HOLDER_NAME,
  //           currentBalance: parseFloat(currentAccount.CURRENT_BALANCE || 0),
  //           status: currentAccount.STATUS
  //         },
  //         loans: loansResult.map(loan => ({
  //           loanId: loan.LOAN_ID,
  //           loanType: loan.LOAN_TYPE,
  //           loanAmount: parseFloat(loan.LOAN_AMOUNT || 0),
  //           outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT || 0),
  //           interestRate: parseFloat(loan.INTEREST_RATE || 0),
  //           dueDate: loan.DUE_DATE
  //         })),
  //         summary: {
  //           totalOutstanding,
  //           hasActiveLoans: loansResult.length > 0,
  //           isBalanceNegative: parseFloat(currentAccount.CURRENT_BALANCE || 0) < 0,
  //           canIssueCheque
  //         }
  //       }
  //     });

  //   } catch (error) {
  //     console.error('Check saving account loans error:', error);
  //     res.status(500).json({
  //       success: false,
  //       message: 'Failed to check account loan status: ' + error.message
  //     });
  //   } finally {
  //     try { await conn.close(); } catch {}
  //   }
  // }


  // In loanController.js - fix the checkSavingAccountLoans method
static async checkSavingAccountLoans(req, res) {
  const { accountNo } = req.params;
  
  if (!accountNo) {
    return res.status(400).json({
      success: false,
      message: 'Account number is required'
    });
  }

  console.log('Checking saving account loans for:', accountNo);

  const conn = await getConnection();
  try {
    // Check if this saving account has a linked current account
    const currentAccountQuery = `
      SELECT CA.ACCOUNT_NO, CA.HOLDER_NAME, CA.CURRENT_BALANCE, CA.STATUS
      FROM CURRENT_ACCOUNTS CA
      WHERE CA.LINKED_SAVING_ACCOUNT = ?
    `;
    
    const currentAccountResult = await conn.query(currentAccountQuery, [accountNo]);
    
    if (currentAccountResult.length === 0) {
      // No linked current account - allow cheque issuance
      console.log('No linked current account found for:', accountNo);
      return res.json({
        success: true,
        data: {
          hasLinkedCurrentAccount: false,
          canIssueCheque: true,
          message: 'No linked current account found - cheque issuance allowed'
        }
      });
    }

    const currentAccount = currentAccountResult[0];
    console.log('Found linked current account:', currentAccount.ACCOUNT_NO);
    
    // Get loans for the current account - FIXED COLUMN NAMES
    const loansQuery = `
      SELECT LOAN_ID, LOAN_TYPE, LOAN_AMOUNT, OUTSTANDING_AMOUNT, INTEREST_RATE, DUE_DATE
      FROM LOANS 
      WHERE ACCOUNT_NO = ? AND STATUS = 'ACTIVE'
    `;
    
    const loansResult = await conn.query(loansQuery, [currentAccount.ACCOUNT_NO]);
    
    console.log('Found loans:', loansResult.length);

    const totalOutstanding = loansResult.reduce((sum, loan) => 
      sum + parseFloat(loan.OUTSTANDING_AMOUNT || 0), 0
    );

    const canIssueCheque = parseFloat(currentAccount.CURRENT_BALANCE || 0) >= 0 && loansResult.length === 0;

    console.log('Can issue cheque:', canIssueCheque, 'Balance:', currentAccount.CURRENT_BALANCE, 'Loans count:', loansResult.length);

    res.json({
      success: true,
      data: {
        hasLinkedCurrentAccount: true,
        currentAccount: {
          accountNo: currentAccount.ACCOUNT_NO,
          holderName: currentAccount.HOLDER_NAME,
          currentBalance: parseFloat(currentAccount.CURRENT_BALANCE || 0),
          status: currentAccount.STATUS
        },
        loans: loansResult.map(loan => ({
          loanId: loan.LOAN_ID,
          loanType: loan.LOAN_TYPE,
          loanAmount: parseFloat(loan.LOAN_AMOUNT || 0),
          outstandingAmount: parseFloat(loan.OUTSTANDING_AMOUNT || 0),
          interestRate: parseFloat(loan.INTEREST_RATE || 0),
          dueDate: loan.DUE_DATE
        })),
        summary: {
          totalOutstanding,
          hasActiveLoans: loansResult.length > 0,
          isBalanceNegative: parseFloat(currentAccount.CURRENT_BALANCE || 0) < 0,
          canIssueCheque
        }
      }
    });

  } catch (error) {
    console.error('Check saving account loans error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check account loan status: ' + error.message
    });
  } finally {
    try { await conn.close(); } catch {}
  }
}
}

module.exports = LoanController;


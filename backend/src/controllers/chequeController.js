const { validateChequeByNumber } = require('../models/chequeModel.js');
const { logValidationEvent, createChequeEntry } = require('../models/entriesModel.js');

const { issueChequeBook } = require('../models/chequeModel.js');

async function validateCheque(req, res) {
  const { chequeNo } = req.body;
  console.log("Validating cheque: ",chequeNo);
  if (!chequeNo) return res.status(400).json({ message: 'chequeNo is required' });
  try {
    const result = await validateChequeByNumber(chequeNo);
    console.log("Validation result: ",result);
    try {
      await logValidationEvent({
        chequeNo: result.chequeNo,
        accountNo: result.accountNo !== 'N/A' ? result.accountNo : null,
        status: mapResultStatusToEntryStatus(result.status),
        createdBy: (req.user && req.user.username) || null,
      });
    } catch (logErr) {
      console.error('Failed to log validation event:', logErr);
    }
    
    if (!result) return res.status(404).json({ message: 'Cheque not found' });
    return res.json(result);
  } catch (e) {
    return res.status(500).json({ message: 'Validation failed' });
  }
}

async function issueCheque(req, res) {
  const { accountNo, startChequeNo, numberOfPages } = req.body;
  
  if (!accountNo || !startChequeNo || !numberOfPages) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (startChequeNo.length !== 6) {
    return res.status(400).json({ message: 'Cheque number must be 6 digits' });
  }

  if (numberOfPages < 1 || numberOfPages > 100) {
    return res.status(400).json({ message: 'Number of pages must be between 1 and 100' });
  }

  try {
    const result = await issueChequeBook(accountNo, startChequeNo, numberOfPages);
    return res.json({ 
      success: true, 
      message: `Successfully issued ${numberOfPages} cheque(s)`,
      issuedCheques: result 
    });
  } catch (error) {
    console.error('Issue cheque error:', error);
    return res.status(500).json({ message: error.message || 'Failed to issue cheque book' });
  }
}

async function submitEntry(req, res) {
  const { chequeNo, accountNo, amount, status } = req.body;
  if (!chequeNo) return res.status(400).json({ message: 'chequeNo is required' });
  try {
    await createChequeEntry({
      chequeNo,
      accountNo: accountNo || null,
      entryType: 'SUBMISSION',
      status: status || 'PENDING',
      amount: amount || null,
      createdBy: (req.user && req.user.username) || null,
    });
    return res.json({ success: true });
  } catch (e) {
    console.error('Submit entry error:', e);
    return res.status(500).json({ message: 'Failed to submit cheque entry' });
  }
}

function mapResultStatusToEntryStatus(resultStatus) {
  const s = String(resultStatus || '').toUpperCase();
  if (s === 'VALID') return 'VALID';
  if (s === 'ACCOUNT CLOSED') return 'ACCOUNT_CLOSED';
  if (s === 'INVALID') return 'INVALID';
  return s || null;
}

module.exports = {
  validateCheque,
  issueCheque,
  submitEntry
};

const { getAllAccounts } = require('../models/accountsModel.js');

async function getAccounts(req, res) {
  try {
    const accounts = await getAllAccounts();
    return res.json(accounts);
  } catch (error) {
    console.error('Get accounts error:', error);
    return res.status(500).json({ message: 'Failed to fetch accounts' });
  }
}

async function getStatus(req, res) {
  const { accountNo } = req.params;
  if (!accountNo) return res.status(400).json({ message: 'accountNo is required' });
  try {
    const status = await getAccountStatusByNo(accountNo);
    if (!status) return res.status(404).json({ message: 'Account not found' });
    return res.json(status);
  } catch {
    return res.status(500).json({ message: 'Failed to fetch account status' });
  }
}

module.exports = {
  getAccounts,
  getStatus
};
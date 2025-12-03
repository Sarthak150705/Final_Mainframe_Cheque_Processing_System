// backend/routes/index.js
const { Router } = require('express');
const auth = require('./auth.js');
const cheque = require('./cheque.js');
const account = require('./account.js');
const exceptions = require('./exceptions.js');
const reports = require('./reports.js');
const metrics = require('./metrics.js');
const users = require('./users.js');
const chequeRequestRoutes = require('./chequeRequestRoutes');
const loanRoutes = require('./loanRoutes'); // NEW

const apiRouter = Router();

apiRouter.use('/auth', auth);
apiRouter.use('/cheque', cheque);
apiRouter.use('/account', account);
apiRouter.use('/exceptions', exceptions);
apiRouter.use('/reports', reports);
apiRouter.use('/users', users);
apiRouter.use('/metrics', metrics);
apiRouter.use('/cheque-requests', chequeRequestRoutes);
apiRouter.use('/loans', loanRoutes); // NEW

module.exports = {
  apiRouter
};

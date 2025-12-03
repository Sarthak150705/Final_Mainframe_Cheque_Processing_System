const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { apiRouter } = require('./routes/index.js');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', apiRouter);

module.exports = app;

const {
  getMetricsSummary,
  getRecentActivity,
  getPerUserValidationCounts,
} = require('../models/entriesModel.js');

async function summary(req, res) {
  try {
    const data = await getMetricsSummary();
    const perUser = await getPerUserValidationCounts();
    return res.json({ ...data, perUser });
  } catch (e) {
    return res.status(500).json({ message: 'Failed to load metrics' });
  }
}

async function recent(req, res) {
  const { limit } = req.query;
  try {
    const data = await getRecentActivity(limit ? Number(limit) : 10);
    return res.json(data);
  } catch (e) {
    return res.status(500).json({ message: 'Failed to load recent activity' });
  }
}

module.exports = {
  summary,
  recent,
};



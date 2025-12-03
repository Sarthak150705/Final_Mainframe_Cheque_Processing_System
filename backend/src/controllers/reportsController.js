// import { Request, Response } from 'express';
// import { generateReport } from '../models/reportsModel.js';

// export async function generate(req: Request, res: Response) {
//   const { type, period } = req.body as { type: string; period: string };
//   if (!type || !period) return res.status(400).json({ message: 'type and period are required' });
//   try {
//     const filePath = await generateReport(type, period);
//     return res.json({ success: true, downloadUrl: `/api/reports/download?path=${encodeURIComponent(filePath)}` });
//   } catch {
//     return res.status(500).json({ message: 'Failed to generate report' });
//   }
// }

// export async function download(req: Request, res: Response) {
//   const pathParam = String(req.query.path || '');
//   if (!pathParam) return res.status(400).json({ message: 'path is required' });
//   return res.download(pathParam);
// }


const { generateReport } = require('../models/reportsModel.js');

async function generate(req, res) {
  const { type, period } = req.body;
  if (!type || !period) return res.status(400).json({ message: 'type and period are required' });
  try {
    const filePath = await generateReport(type, period);
    return res.json({ success: true, downloadUrl: `/api/reports/download?path=${encodeURIComponent(filePath)}` });
  } catch {
    return res.status(500).json({ message: 'Failed to generate report' });
  }
}

async function download(req, res) {
  const pathParam = String(req.query.path || '');
  if (!pathParam) return res.status(400).json({ message: 'path is required' });
  return res.download(pathParam);
}

module.exports = {
  generate,
  download
};


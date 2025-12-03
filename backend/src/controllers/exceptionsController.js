// import { Request, Response } from 'express';
// import { getAllExceptions, resolveException } from '../models/exceptionsModel.js';

// export async function listExceptions(_req: Request, res: Response) {
//   try {
//     const items = await getAllExceptions();
//     return res.json(items);
//   } catch {
//     return res.status(500).json({ message: 'Failed to load exceptions' });
//   }
// }

// export async function resolve(req: Request, res: Response) {
//   const { id } = req.params as { id: string };
//   if (!id) return res.status(400).json({ message: 'id is required' });
//   try {
//     await resolveException(id);
//     return res.json({ success: true });
//   } catch {
//     return res.status(500).json({ message: 'Failed to resolve exception' });
//   }
// }


const { getAllExceptions, resolveException } = require('../models/exceptionsModel.js');

async function listExceptions(_req, res) {
  try {
    const items = await getAllExceptions();
    return res.json(items);
  } catch {
    return res.status(500).json({ message: 'Failed to load exceptions' });
  }
}

async function resolve(req, res) {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: 'id is required' });
  try {
    await resolveException(id);
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ message: 'Failed to resolve exception' });
  }
}

module.exports = {
  listExceptions,
  resolve
};
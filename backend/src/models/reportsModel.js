// import fs from 'fs/promises';
// import path from 'path';

// export async function generateReport(type: string, period: string): Promise<string> {
//   const reportsDir = path.resolve(process.cwd(), 'generated-reports');
//   await fs.mkdir(reportsDir, { recursive: true });
//   const filename = `${type}-${period}-${Date.now()}.txt`;
//   const full = path.join(reportsDir, filename);
//   await fs.writeFile(full, `Report: ${type} for ${period} generated at ${new Date().toISOString()}\n`);
//   return full;
// }







const fs = require('fs').promises;
const path = require('path');

async function generateReport(type, period) {
  const reportsDir = path.resolve(process.cwd(), 'generated-reports');
  await fs.mkdir(reportsDir, { recursive: true });
  const filename = `${type}-${period}-${Date.now()}.txt`;
  const full = path.join(reportsDir, filename);
  await fs.writeFile(full, `Report: ${type} for ${period} generated at ${new Date().toISOString()}\n`);
  return full;
}

module.exports = {
  generateReport
};



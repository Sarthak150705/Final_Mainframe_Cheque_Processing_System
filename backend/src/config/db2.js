const ibmdb = require('ibm_db');

let pooledConnection = null;

function getDb2Pool() {
  if (pooledConnection) return pooledConnection;
  const pool = new ibmdb.Pool();
  console.log("DB2 Pool created");
  pooledConnection = pool;
  return pool;
}

async function getConnection() {
  const pool = getDb2Pool();
  const dsn = process.env.DB2_DSN || buildDsnFromEnv();
  if (!dsn) throw new Error('DB2 connection string is not configured');

  return new Promise((resolve, reject) => {
    pool.open(dsn, (err, conn) => {
      if (err) {
        console.error('Connection error:', err);
        reject(err);
      } else {
        resolve(conn);
      }
    });
  });
}

function buildDsnFromEnv() {
  const db = process.env.DB2_DATABASE || 'MF_DB';
  const host = process.env.DB2_HOST || 'localhost';
  const port = process.env.DB2_PORT || '50000';
  const uid = process.env.DB2_UID || 'sarthakadmin';
  const pwd = process.env.DB2_PWD || 'Sarthak@1234';

  return `DATABASE=${db};HOSTNAME=${host};PORT=${port};PROTOCOL=TCPIP;UID=${uid};PWD=${pwd};`;
}

module.exports = {
  getDb2Pool,
  getConnection
};

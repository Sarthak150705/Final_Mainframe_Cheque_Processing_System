// import dotenv from 'dotenv';
// dotenv.config();

// import app from './app.js';

// const port = Number(process.env.PORT || 3000);

// app.listen(port, () => {
//   // eslint-disable-next-line no-console
//   console.log(`Server listening on port ${port}`);
// });




// require('dotenv').config();

// const app = require('./app.js');

// const port = Number(process.env.PORT || 5000);

// app.listen(port, () => {
//   // eslint-disable-next-line no-console
//   console.log(`Server listening on port ${port}`);
// });



// backend/src/server.js
require('dotenv').config();

const app = require('./app.js');
const { initializeDb } = require('./config/initializeDb');

const port = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    console.log('🔹 Initializing DB...');
    await initializeDb(); // Wait until tables are created
    console.log('🔹 DB initialized successfully');

    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1); // Stop the process if DB fails
  }
}





// Start the server
startServer();

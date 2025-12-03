// // // import { Request, Response } from 'express';
// // // import jwt from 'jsonwebtoken';
// // // import bcrypt from 'bcryptjs';
// // // import { findUserByUsername } from '../models/userModel.js';

// // // export async function login(req: Request, res: Response) {
// // //   const { username, password } = req.body as { username: string; password: string };
// // //   if (!username || !password) {
// // //     return res.status(400).json({ message: 'Username and password are required' });
// // //   }
// // //   try {
// // //     const user = await findUserByUsername(username);
// // //     if (!user) {
// // //       return res.status(401).json({ message: 'Invalid credentials' });
// // //     }
// // //     const valid = await bcrypt.compare(password, user.passwordHash);
// // //     if (!valid) {
// // //       return res.status(401).json({ message: 'Invalid credentials' });
// // //     }
// // //     const token = jwt.sign(
// // //       { id: user.id, username: user.username, role: user.role },
// // //       process.env.JWT_SECRET || 'dev-secret',
// // //       { expiresIn: '8h' }
// // //     );
// // //     return res.json({ success: true, token, user: { id: user.id, username: user.username, role: user.role } });
// // //   } catch (err) {
// // //     return res.status(500).json({ message: 'Login failed' });
// // //   }
// // // }



// // const jwt = require('jsonwebtoken');
// // const bcrypt = require('bcryptjs');
// // const { findUserByUsername } = require('../models/userModel.js');

// // async function login(req, res) {
// //   const { username, password } = req.body;
// //   if (!username || !password) {
// //     return res.status(400).json({ message: 'Username and password are required' });
// //   }
// //   try {
// //     const user = await findUserByUsername(username);
// //     if (!user) {
// //       return res.status(401).json({ message: 'Invalid credentials' });
// //     }
// //     const valid = await bcrypt.compare(password, user.passwordHash);
// //     if (!valid) {
// //       return res.status(401).json({ message: 'Invalid credentials' });
// //     }
// //     const token = jwt.sign(
// //       { id: user.id, username: user.username, role: user.role },
// //       process.env.JWT_SECRET || 'dev-secret',
// //       { expiresIn: '8h' }
// //     );
// //     return res.json({ success: true, token, user: { id: user.id, username: user.username, role: user.role } });
// //   } catch (err) {
// //     return res.status(500).json({ message: 'Login failed' });
// //   }
// // }

// // module.exports = {
// //   login
// // };




// const jwt = require('jsonwebtoken');
// const bcrypt = require('bcryptjs');
// const { findUserByUsername } = require('../models/userModel.js');

// async function login(req, res) {
//   const { username, password } = req.body;
//   if (!username || !password) {
//     return res.status(400).json({ message: 'Username and password are required' });
//   }
  
//   try {
//     const user = await findUserByUsername(username);
//     if (!user) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

//     const valid = await bcrypt.compare(password, user.passwordHash);
//     if (!valid) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

//     const token = jwt.sign(
//       { id: user.id, username: user.username, role: user.role },
//       process.env.JWT_SECRET || 'dev-secret',
//       { expiresIn: '8h' }
//     );

//     return res.json({ 
//       success: true, 
//       token, 
//       user: { 
//         id: user.id, 
//         username: user.username, 
//         role: user.role 
//       } 
//     });
//   } catch (err) {
//     console.error('Login error:', err);
//     return res.status(500).json({ message: 'Login failed' });
//   }
// }

// module.exports = {
//   login
// };



const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { findUserByUsername, createUser } = require('../models/userModel.js');

async function login(req, res) {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  try {
    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '8h' }
    );
    return res.json({ success: true, token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Login failed' });
  }
}

async function signup(req, res) {
  const { username, password, role = 'Employee' } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }

  try {
    const user = await createUser(username, password, role);
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '8h' }
    );
    return res.json({ 
      success: true, 
      token, 
      user: { 
        id: user.id, 
        username: user.username, 
        role: user.role 
      } 
    });
  } catch (err) {
    console.error('Signup error:', err);
    if (err.message === 'User already exists') {
      return res.status(409).json({ message: 'Username already exists' });
    }
    return res.status(500).json({ message: 'Signup failed' });
  }
}

module.exports = {
  login,
  signup
};
// // import { Router } from 'express';
// // import { login } from '../controllers/authController.js';

// // const router = Router();

// // router.post('/login', login);

// // export default router;



// const { Router } = require('express');
// const { login } = require('../controllers/authController.js');

// const router = Router();

// router.post('/login', login);

// module.exports = router;



const { Router } = require('express');
const { login, signup } = require('../controllers/authController.js');

const router = Router();

router.post('/login', login);
router.post('/signup', signup);

module.exports = router;
const { Router } = require('express');
const { getUsers, updateStatus, removeUser } = require('../controllers/userController.js');
const { requireAuth } = require('../middleware/auth.js');

const router = Router();

router.get('/',  getUsers);
router.patch('/:id/status',  updateStatus);
router.delete('/:id',  removeUser);

module.exports = router;
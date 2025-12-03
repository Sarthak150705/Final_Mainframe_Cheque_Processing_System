const { getAllUsers, updateUserStatus, deleteUser } = require('../models/userModel.js');

async function getUsers(req, res) {
  try {
    const users = await getAllUsers();
    return res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({ message: 'Failed to fetch users' });
  }
}

async function updateStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  
  if (!id || !status) {
    return res.status(400).json({ message: 'ID and status are required' });
  }

  try {
    await updateUserStatus(id, status);
    return res.json({ success: true });
  } catch (error) {
    console.error('Update user status error:', error);
    return res.status(500).json({ message: 'Failed to update user status' });
  }
}

async function removeUser(req, res) {
  const { id } = req.params;
  
  if (!id) {
    return res.status(400).json({ message: 'User ID is required' });
  }

  // Prevent users from deleting themselves
  if (req.user.id === id) {
    return res.status(400).json({ message: 'Cannot delete your own account' });
  }

  try {
    await deleteUser(id);
    return res.json({ success: true });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({ message: 'Failed to delete user' });
  }
}

module.exports = {
  getUsers,
  updateStatus,
  removeUser
};
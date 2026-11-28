const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin', 'teamlead'), getUsers);
router.get('/:id', authorize('admin', 'teamlead'), getUser);

router.put('/:id', authorize('admin'), [
  body('name').optional().trim().notEmpty(),
  body('email').optional().isEmail(),
  body('role').optional().isIn(['admin', 'teamlead', 'member'])
], validate, updateUser);

router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;

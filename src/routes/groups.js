const express = require('express');
const { listGroups, getGroupById } = require('../controllers/groupsController');

const router = express.Router();
router.get('/', listGroups);
router.get('/:id', getGroupById);

module.exports = router;

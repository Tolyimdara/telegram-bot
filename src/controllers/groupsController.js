const groupService = require('../services/groupService');
const { isValidGroupId } = require('../utils/validators');
const logger = require('../utils/logger');

async function listGroups(req, res) {
  try {
    const activeOnly = req.query.activeOnly === 'true';
    const limit = Math.min(Number(req.query.limit) || 100, 1000);
    const groups = await groupService.listGroups({ activeOnly, limit });
    res.json({ count: groups.length, groups });
  } catch (error) {
    logger.error('GET /groups failed', { error: error.message });
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getGroupById(req, res) {
  const { id } = req.params;

  if (!isValidGroupId(id)) {
    return res.status(400).json({ error: 'Invalid group id' });
  }

  try {
    const group = await groupService.getGroupByTelegramId(id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    res.json(group);
  } catch (error) {
    logger.error('GET /groups/:id failed', { error: error.message });
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { listGroups, getGroupById };

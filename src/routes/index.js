const express = require('express');
const apiKeyAuth = require('../middlewares/apiKeyAuth');

const healthRoutes = require('./health');
const statsRoutes = require('./stats');
const groupsRoutes = require('./groups');
const eventsRoutes = require('./events');

const router = express.Router();

router.use(apiKeyAuth);

router.use('/health', healthRoutes);
router.use('/stats', statsRoutes);
router.use('/groups', groupsRoutes);
router.use('/events', eventsRoutes);

module.exports = router;

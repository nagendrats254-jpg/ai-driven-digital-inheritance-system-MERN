const router = require('express').Router();

router.use('/auth', require('./authRoutes'));
router.use('/assets', require('./assetRoutes'));
router.use('/nominee', require('./nomineeRoutes'));
router.use('/inactivity', require('./inactivityRoutes'));
router.use('/email', require('./emailRoutes'));
router.use('/transfers', require('./transferRoutes'));
router.use('/risk', require('./riskRoutes'));
router.use('/blockchain', require('./blockchainRoutes'));
router.use('/admin', require('./adminRoutes'));

router.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok', mode: 'PROTOTYPE' } }));

module.exports = router;

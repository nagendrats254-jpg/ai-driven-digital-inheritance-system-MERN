const router = require('express').Router();
const c = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('ADMIN'));
router.get('/stats', c.stats);
router.get('/users', c.users);
router.get('/events', c.events);
router.get('/transfers', c.transfers);

module.exports = router;

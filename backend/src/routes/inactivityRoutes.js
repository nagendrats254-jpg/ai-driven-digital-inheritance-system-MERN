const router = require('express').Router();
const c = require('../controllers/inactivityController');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);
router.get('/status', c.status);
router.post('/activity', c.confirmActivity);
router.post('/simulate', validate(c.simulateSchema), c.simulate);

module.exports = router;

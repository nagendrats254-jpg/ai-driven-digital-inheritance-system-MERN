const router = require('express').Router();
const c = require('../controllers/emailController');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);
router.get('/types', (_req, res) => res.json({ success: true, data: c.EMAIL_TYPES }));
router.get('/events', c.listEvents);
router.post('/simulate', validate(c.simulateSchema), c.simulate);

module.exports = router;

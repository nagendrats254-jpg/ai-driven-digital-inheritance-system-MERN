const router = require('express').Router();
const c = require('../controllers/riskController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);
router.get('/preview', c.preview);
router.post('/evaluate', c.evaluate);
router.get('/:userId', c.history);

module.exports = router;

const router = require('express').Router();
const c = require('../controllers/blockchainController');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);
router.get('/transactions', c.list);
router.post('/simulate', validate(c.simulateSchema), c.simulate);

module.exports = router;

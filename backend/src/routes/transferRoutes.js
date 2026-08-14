const router = require('express').Router();
const c = require('../controllers/transferController');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);
router.get('/', c.list);
router.post('/', c.start);
router.post('/simulate', validate(c.completeSchema), c.complete);

module.exports = router;

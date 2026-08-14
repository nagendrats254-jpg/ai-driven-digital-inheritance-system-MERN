const router = require('express').Router();
const c = require('../controllers/nomineeController');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);
router.get('/', c.get);
router.post('/', validate(c.nomineeSchema), c.upsert);
router.put('/', validate(c.nomineeSchema), c.upsert);
router.post('/verify', c.verify);

module.exports = router;

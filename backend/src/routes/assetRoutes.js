const router = require('express').Router();
const c = require('../controllers/assetController');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);
router.get('/types', (_req, res) => res.json({ success: true, data: c.ASSET_TYPES }));
router.get('/', c.list);
router.post('/', validate(c.assetSchema), c.create);
router.get('/:id', c.getOne);
router.put('/:id', validate(c.assetSchema), c.update);
router.delete('/:id', c.remove);

module.exports = router;

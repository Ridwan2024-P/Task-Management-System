const router = require('express').Router();
const ds = require('../data-source');
const { requireAuth } = require('../auth');
router.use(requireAuth);


module.exports = router;
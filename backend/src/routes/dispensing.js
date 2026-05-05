const router      = require('express').Router()
const requireAuth = require('../middleware/auth')
const ctrl        = require('../controllers/dispensingController')

router.get('/',             requireAuth, ctrl.getAll)
router.get('/dates',        requireAuth, ctrl.getDates)
router.get('/date/:date',   requireAuth, ctrl.getByDate)
router.post('/session',     requireAuth, ctrl.submitSession)

module.exports = router

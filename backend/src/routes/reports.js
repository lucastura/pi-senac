const router      = require('express').Router()
const requireAuth = require('../middleware/auth')
const ctrl        = require('../controllers/reportsController')

router.get('/daily', requireAuth, ctrl.getDaily)
router.get('/dates', requireAuth, ctrl.getDates)

module.exports = router

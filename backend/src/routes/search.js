const router      = require('express').Router()
const requireAuth = require('../middleware/auth')
const ctrl        = require('../controllers/searchController')

router.get('/', requireAuth, ctrl.search)

module.exports = router

const router      = require('express').Router()
const requireAuth = require('../middleware/auth')
const ctrl        = require('../controllers/settingsController')

router.get('/preferences',    requireAuth, ctrl.getPreferences)
router.put('/preferences',    requireAuth, ctrl.updatePreferences)
router.put('/profile',        requireAuth, ctrl.updateProfile)
router.put('/password',       requireAuth, ctrl.changePassword)

module.exports = router

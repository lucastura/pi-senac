const router      = require('express').Router()
const requireAuth = require('../middleware/auth')
const requireRole = require('../middleware/role')
const ctrl        = require('../controllers/usersController')

router.get('/',                requireAuth, requireRole('admin'), ctrl.getAll)
router.post('/',               requireAuth, requireRole('admin'), ctrl.create)
router.patch('/:id/toggle',    requireAuth, requireRole('admin'), ctrl.toggleActive)
router.delete('/:id',          requireAuth, requireRole('admin'), ctrl.delete)

module.exports = router

const router      = require('express').Router()
const requireAuth = require('../middleware/auth')
const requireRole = require('../middleware/role')
const ctrl        = require('../controllers/patientsController')

router.get('/search', requireAuth, ctrl.search)
router.get('/',       requireAuth, ctrl.getAll)
router.get('/:id',    requireAuth, ctrl.getById)
router.post('/',      requireAuth, requireRole('admin', 'doctor'), ctrl.create)
router.put('/:id',    requireAuth, requireRole('admin', 'doctor'), ctrl.update)
router.patch('/:id/toggle', requireAuth, requireRole('admin', 'doctor'), ctrl.toggleActive)
router.delete('/:id', requireAuth, requireRole('admin'), ctrl.delete)

module.exports = router

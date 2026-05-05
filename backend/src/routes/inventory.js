const router      = require('express').Router()
const requireAuth = require('../middleware/auth')
const requireRole = require('../middleware/role')
const ctrl        = require('../controllers/inventoryController')

router.get('/',              requireAuth, ctrl.getAll)
router.get('/filters',       requireAuth, ctrl.getFilters)
router.get('/low-stock',     requireAuth, ctrl.getLowStock)
router.get('/:id',           requireAuth, ctrl.getById)
router.post('/',             requireAuth, requireRole('admin', 'staff'), ctrl.create)
router.put('/:id',           requireAuth, requireRole('admin', 'staff'), ctrl.updateItem)
router.delete('/:id',        requireAuth, requireRole('admin'), ctrl.deleteItem)
router.post('/:id/dispense', requireAuth, requireRole('admin', 'staff', 'doctor'), ctrl.dispense)

module.exports = router

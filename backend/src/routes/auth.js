const router     = require('express').Router()
const requireAuth = require('../middleware/auth')
const ctrl       = require('../controllers/authController')

router.post('/login', ctrl.login)
router.get('/me',    requireAuth, ctrl.me)

module.exports = router

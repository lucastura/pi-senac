const express = require('express')
const router = express.Router()
const usersController = require('../controllers/usersController')
const auth = require('../middleware/auth')
const role = require('../middleware/role') // ou o nome que estiver no seu arquivo

// 1. Obriga todo mundo a estar logado para acessar essas rotas
router.use(auth)

// 🔥 O SEGREDO ESTÁ AQUI: Libera a leitura (GET) para admin, médicos e staff!
// Assim o frontend consegue carregar a lista de médicos no dropdown de pacientes.
router.get('/', role('admin', 'doctor', 'staff'), usersController.getAll)

// 2. Mantém o resto das ações (Criar, Editar, Excluir) trancadas APENAS para Admin
router.post('/', role('admin'), usersController.create)
router.patch('/:id/toggle', role('admin'), usersController.toggleActive)
router.delete('/:id', role('admin'), usersController.delete) 

module.exports = router
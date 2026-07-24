import express from 'express'
import { UserController } from '../controllers/UserController'
import { authMiddleware } from '../middleware/auth'

const router = express.Router()

router.get('/', authMiddleware, UserController.getAllUsers)
router.get('/:id', authMiddleware, UserController.getUserById)
router.post('/', authMiddleware, UserController.createUser)
router.put('/:id', authMiddleware, UserController.updateUser)
router.delete('/:id', authMiddleware, UserController.deleteUser)
router.put('/:id/status', authMiddleware, UserController.updateUserStatus)
router.get('/list/coaches', authMiddleware, UserController.getCoaches)

export default router

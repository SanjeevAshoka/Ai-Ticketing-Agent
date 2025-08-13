import express from 'express';
import { getUsers, loginUser, logoutUser, signupUser, updateUser } from '../controllers/user.js';
import { authMiddleware } from '../middlewares/auth.js';


const router = express.Router();

router.post('/update', authMiddleware, updateUser);
router.get('/users', authMiddleware, getUsers)

router.post('/signup', signupUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);


export default router;
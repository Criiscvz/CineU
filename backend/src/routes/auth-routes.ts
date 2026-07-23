import { Router } from 'express'; import { login,me,register } from '../controllers/auth-controller'; import { authenticate } from '../middlewares/auth';
export const authRoutes=Router().post('/register',register).post('/login',login).get('/me',authenticate,me);

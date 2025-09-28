import { Router } from 'express';
import { authController } from '../controllers/authController';
import { authenticateToken } from '../../../shared/middleware/auth';
import { authRateLimiter } from '../../../shared/middleware/rateLimiter';
import { validateRequest } from '../../../shared/validators/requestValidator';
import { 
  registerSchema, 
  loginSchema, 
  changePasswordSchema, 
  forgotPasswordSchema, 
  resetPasswordSchema 
} from '../validators/authValidators';

const router = Router();

// Public routes with rate limiting
router.post('/register', authRateLimiter, validateRequest(registerSchema), authController.register);
router.post('/login', authRateLimiter, validateRequest(loginSchema), authController.login);
router.post('/refresh', authRateLimiter, authController.refreshToken);
router.post('/forgot-password', authRateLimiter, validateRequest(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authRateLimiter, validateRequest(resetPasswordSchema), authController.resetPassword);

// Protected routes
router.post('/logout', authenticateToken, authController.logout);
router.post('/change-password', authenticateToken, validateRequest(changePasswordSchema), authController.changePassword);
router.get('/profile', authenticateToken, authController.getProfile);

export { router as authRoutes };
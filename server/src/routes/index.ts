import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  adminCreateStoreSchema,
  adminCreateUserSchema,
  changePasswordSchema,
  loginSchema,
  ratingSchema,
  signupSchema,
} from '../validators/schemas';
import * as auth from '../controllers/auth.controller';
import * as admin from '../controllers/admin.controller';
import * as store from '../controllers/store.controller';
import * as owner from '../controllers/owner.controller';

const router = Router();

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false });

// Auth (single login for all roles)
router.post('/auth/signup', authLimiter, validate(signupSchema), auth.signup);
router.post('/auth/login', authLimiter, validate(loginSchema), auth.login);
router.get('/auth/me', authenticate, auth.me);
router.put('/auth/password', authenticate, validate(changePasswordSchema), auth.changePassword);

// System administrator
const adminOnly = [authenticate, authorize('ADMIN')];
router.get('/admin/stats', ...adminOnly, admin.stats);
router.post('/admin/users', ...adminOnly, validate(adminCreateUserSchema), admin.createUser);
router.get('/admin/users', ...adminOnly, admin.listUsers);
router.get('/admin/users/:id', ...adminOnly, admin.getUser);
router.post('/admin/stores', ...adminOnly, validate(adminCreateStoreSchema), admin.createStore);
router.get('/admin/stores', ...adminOnly, admin.listStores);
router.get('/admin/owners/available', ...adminOnly, admin.availableOwners);

// Normal user
router.get('/stores', authenticate, authorize('USER'), store.listStores);
router.put('/stores/:id/rating', authenticate, authorize('USER'), validate(ratingSchema), store.rateStore);

// Store owner
router.get('/owner/dashboard', authenticate, authorize('OWNER'), owner.dashboard);

export default router;

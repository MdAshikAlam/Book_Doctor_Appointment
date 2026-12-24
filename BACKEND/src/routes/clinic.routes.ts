import { Router } from 'express';
import * as clinicController from '../controllers/clinic.controller';
import * as reviewController from '../controllers/review.controller';
import { protect, restrictTo, optionalProtect } from '../middlewares/auth';
import { branchHandler } from '../middlewares/branchHandler';
import { cacheResponse, invalidateCache } from '../middlewares/cache';
import { UserRole } from '../models/User';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Clinics
 *   description: Clinic management
 */

/**
 * @swagger
 * /clinics:
 *   get:
 *     summary: Get all clinics
 *     tags: [Clinics]
 *     responses:
 *       200:
 *         description: List of clinics
 */
router.get(
  '/',
  optionalProtect,
  branchHandler,
  cacheResponse({
    prefix: 'clinics:list',
    ttlSeconds: 120,
    scope: 'userOrPublic',
  }),
  clinicController.getClinics
);
router.get('/pending', protect, restrictTo(UserRole.SUPER_ADMIN), clinicController.getPendingClinics);
router.get('/hierarchy-tree', protect, restrictTo(UserRole.SUPER_ADMIN), clinicController.getClinicHierarchyTree);
router.patch(
  '/:id/status',
  protect,
  restrictTo(UserRole.SUPER_ADMIN),
  invalidateCache('clinics:', 'doctors:', 'search:', 'analytics:'),
  clinicController.updateClinicStatus
);
router.get(
  '/:id',
  optionalProtect,
  branchHandler,
  cacheResponse({
    prefix: 'clinics:detail',
    ttlSeconds: 120,
    cacheControl: 'public, max-age=60, stale-while-revalidate=120',
  }),
  clinicController.getClinic
);

/**
 * @swagger
 * /clinics:
 *   post:
 *     summary: Create a new clinic
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Clinic'
 *     responses:
 *       201:
 *         description: Clinic created
 */
router.post(
  '/',
  protect,
  branchHandler,
  restrictTo(UserRole.ADMIN),
  invalidateCache('clinics:', 'doctors:', 'search:', 'analytics:'),
  clinicController.createClinic
);

router.patch(
  '/:id',
  protect,
  branchHandler,
  restrictTo(UserRole.ADMIN),
  invalidateCache('clinics:', 'doctors:', 'search:', 'analytics:'),
  clinicController.updateClinic
);

router.patch(
  '/:id/verify',
  protect,
  branchHandler,
  restrictTo(UserRole.SUPER_ADMIN),
  invalidateCache('clinics:', 'doctors:', 'search:', 'analytics:'),
  clinicController.verifyClinic
);

router.delete(
  '/:id',
  protect,
  branchHandler,
  restrictTo(UserRole.ADMIN),
  invalidateCache('clinics:', 'doctors:', 'search:', 'analytics:'),
  clinicController.deleteClinic
);

// Review Routes
router.post(
  '/:clinicId/reviews',
  protect,
  invalidateCache('clinics:'),
  reviewController.createReview
);
router.get(
  '/:clinicId/reviews',
  optionalProtect,
  cacheResponse({
    prefix: 'clinics:reviews',
    ttlSeconds: 120,
  }),
  reviewController.getClinicReviews
);

export default router;

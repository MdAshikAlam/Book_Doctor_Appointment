import { Router } from 'express';
import * as doctorController from '../controllers/doctor.controller';
import * as reviewController from '../controllers/review.controller';
import { protect, restrictTo, optionalProtect, checkDoctorOwnership } from '../middlewares/auth';
import { branchHandler } from '../middlewares/branchHandler';
import { cacheResponse, invalidateCache } from '../middlewares/cache';
import { UserRole } from '../models/User';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Doctors
 *   description: Doctor profile and search
 */

/**
 * @swagger
 * /doctors:
 *   get:
 *     summary: Get all doctors
 *     tags: [Doctors]
 *     responses:
 *       200:
 *         description: List of doctors
 */
router.get(
  '/',
  optionalProtect,
  branchHandler,
  cacheResponse({
    prefix: 'doctors:list',
    ttlSeconds: 120,
    scope: 'branch',
  }),
  doctorController.getDoctors
);

/**
 * @swagger
 * /doctors/{id}:
 *   get:
 *     summary: Get doctor by ID
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Doctor details
 */
router.get('/pending', protect, restrictTo(UserRole.SUPER_ADMIN), doctorController.getPendingDoctors);
router.patch(
  '/:id/status',
  protect,
  restrictTo(UserRole.SUPER_ADMIN),
  invalidateCache('doctors:', 'search:', 'analytics:'),
  doctorController.updateDoctorStatus
);

router.get(
  '/me',
  protect,
  branchHandler,
  restrictTo(UserRole.DOCTOR),
  doctorController.getMyProfile
);

router.get(
  '/:id',
  cacheResponse({
    prefix: 'doctors:detail',
    ttlSeconds: 120,
    cacheControl: 'public, max-age=60, stale-while-revalidate=120',
  }),
  doctorController.getDoctor
);

router.post(
  '/profile',
  protect,
  branchHandler,
  restrictTo(UserRole.DOCTOR),
  invalidateCache('doctors:', 'search:', 'analytics:'),
  doctorController.createMyProfile
);

router.post(
  '/',
  protect,
  branchHandler,
  restrictTo(UserRole.ADMIN),
  invalidateCache('doctors:', 'search:', 'analytics:'),
  doctorController.adminCreateDoctor
);

router.patch(
  '/:id',
  protect,
  branchHandler,
  restrictTo(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.DOCTOR),
  checkDoctorOwnership,
  invalidateCache('doctors:', 'search:', 'analytics:'),
  doctorController.adminUpdateDoctor
);

router.delete(
  '/:id',
  protect,
  branchHandler,
  restrictTo(UserRole.ADMIN),
  checkDoctorOwnership,
  invalidateCache('doctors:', 'search:', 'analytics:'),
  doctorController.deleteDoctor
);

router.post(
  '/:id/availability/generate',
  protect,
  branchHandler,
  restrictTo(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.DOCTOR),
  checkDoctorOwnership,
  invalidateCache('doctors:'),
  doctorController.generateAvailability
);

router.post(
  '/:id/leave',
  protect,
  branchHandler,
  restrictTo(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.DOCTOR),
  checkDoctorOwnership,
  invalidateCache('doctors:'),
  doctorController.addLeave
);

// Review routes
router.post(
  '/:id/reviews',
  protect,
  invalidateCache('doctors:'),
  reviewController.createOrUpdateDoctorReview
);

router.get(
  '/:id/reviews',
  optionalProtect,
  cacheResponse({
    prefix: 'doctors:reviews',
    ttlSeconds: 120,
  }),
  reviewController.getDoctorReviews
);

export default router;

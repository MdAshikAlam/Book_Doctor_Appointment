import { Router } from 'express';
import * as utilityController from '../controllers/utility.controller';
import { cacheResponse } from '../middlewares/cache';

const router = Router();

router.get(
  '/states',
  cacheResponse({
    prefix: 'utility:states',
    ttlSeconds: 86400,
    cacheControl: 'public, max-age=86400',
  }),
  utilityController.getStates
);
router.get(
  '/districts',
  cacheResponse({
    prefix: 'utility:districts',
    ttlSeconds: 86400,
    cacheControl: 'public, max-age=86400',
  }),
  utilityController.getDistricts
);
router.post('/reverse-geocode', utilityController.handleReverseGeocode);

export default router;

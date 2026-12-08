import { Router } from 'express';
import * as listingController from '../controllers/listingController.js';
import * as reviewController from '../controllers/reviewController.js';
import { optionalAuth } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { listingIdParam, searchListingsSchema } from '../validators/listingValidators.js';

const router = Router();

router.get('/', validate(searchListingsSchema), listingController.search);
router.get('/featured', listingController.featured);
router.get('/:id', optionalAuth, validate(listingIdParam), listingController.getOne);
router.get('/:id/related', validate(listingIdParam), listingController.related);
router.get('/:id/reviews', validate(listingIdParam), reviewController.forListing);

export default router;

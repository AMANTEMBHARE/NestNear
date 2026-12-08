/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Liveness and database status
 *     responses:
 *       200:
 *         description: Service is healthy
 *
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register as student or provider (admin role is rejected)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               role: { type: string, enum: [student, provider] }
 *     responses:
 *       201:
 *         description: Account created, refresh cookie set
 *
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login with email and password
 *     responses:
 *       200:
 *         description: Access token returned; refresh token in HttpOnly cookie
 *
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Rotate refresh token
 *     security: [{ csrf: [] }]
 *     responses:
 *       200:
 *         description: New access token
 *
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Revoke current refresh token
 *     security: [{ csrf: [] }]
 *
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Current user profile
 *     security: [{ bearerAuth: [] }]
 *
 * /listings:
 *   get:
 *     tags: [Listings]
 *     summary: Search listings with filters, sort and pagination
 *     parameters:
 *       - in: query
 *         name: q
 *       - in: query
 *         name: city
 *       - in: query
 *         name: propertyType
 *       - in: query
 *         name: minRent
 *       - in: query
 *         name: maxRent
 *       - in: query
 *         name: sort
 *         schema: { enum: [price_asc, price_desc, newest, rating] }
 *
 * /listings/featured:
 *   get:
 *     tags: [Listings]
 *     summary: Featured approved listings
 *
 * /listings/{id}:
 *   get:
 *     tags: [Listings]
 *     summary: Listing details, reviews and favorite flag
 *
 * /student/favorites:
 *   get:
 *     tags: [Student]
 *     security: [{ bearerAuth: [] }]
 *   post:
 *     tags: [Student]
 *     security: [{ bearerAuth: [] }, { csrf: [] }]
 *
 * /student/bookings:
 *   get:
 *     tags: [Student]
 *     security: [{ bearerAuth: [] }]
 *   post:
 *     tags: [Student]
 *     security: [{ bearerAuth: [] }, { csrf: [] }]
 *
 * /provider/listings:
 *   get:
 *     tags: [Provider]
 *     security: [{ bearerAuth: [] }]
 *   post:
 *     tags: [Provider]
 *     security: [{ bearerAuth: [] }, { csrf: [] }]
 *
 * /provider/bookings:
 *   get:
 *     tags: [Provider]
 *     security: [{ bearerAuth: [] }]
 *
 * /notifications:
 *   get:
 *     tags: [Notifications]
 *     security: [{ bearerAuth: [] }]
 *
 * /admin/stats:
 *   get:
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */

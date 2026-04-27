// backend/routes/index.js
const express = require('express');
const router  = express.Router();

const { register, login }                              = require('../controllers/authController');
const { planRoute, getMunicipalities, saveRoute }      = require('../controllers/routeController');
const { getAllSpots, getSpotById, createSpot, updateSpot } = require('../controllers/spotsController');
const { createBooking, getMyBookings, getVendorBookings, updateBookingStatus } = require('../controllers/bookingController');
const { authMiddleware, requireRole }                  = require('../middleware/auth');

// ── AUTH ──────────────────────────────────────────────────
router.post('/auth/register', register);
router.post('/auth/login',    login);

// ── MUNICIPALITIES ────────────────────────────────────────
router.get('/municipalities', getMunicipalities);

// ── ROUTE PLANNER (core feature) ─────────────────────────
router.get('/routes/plan',       planRoute);                          // public
router.post('/routes/save',      authMiddleware, saveRoute);          // logged-in tourist

// ── TOURIST SPOTS ─────────────────────────────────────────
router.get('/spots',     getAllSpots);
router.get('/spots/:id', getSpotById);
router.post('/spots',    authMiddleware, requireRole('admin'), createSpot);
router.put('/spots/:id', authMiddleware, requireRole('admin'), updateSpot);

// ── BOOKINGS ──────────────────────────────────────────────
router.post('/bookings',              authMiddleware, createBooking);
router.get('/bookings/my',            authMiddleware, getMyBookings);
router.get('/bookings/vendor',        authMiddleware, requireRole('vendor','admin'), getVendorBookings);
router.patch('/bookings/:id/status',  authMiddleware, requireRole('vendor','admin'), updateBookingStatus);

module.exports = router;

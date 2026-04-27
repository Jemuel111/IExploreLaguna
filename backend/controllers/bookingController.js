// backend/controllers/bookingController.js
const db = require('../config/db');

// POST /api/bookings – create a new booking
async function createBooking(req, res) {
  const {
    amenity_id,
    route_id,
    check_in_date,
    check_out_date,
    num_guests,
    payment_method,
    special_requests,
  } = req.body;
  const userId = req.user.id;

  if (!amenity_id || !check_in_date || !check_out_date || !payment_method)
    return res.status(400).json({ error: 'Missing required booking fields.' });

  try {
    // Get amenity price
    const [amenityRows] = await db.query(
      'SELECT * FROM amenities WHERE id = ?',
      [amenity_id]
    );
    if (amenityRows.length === 0)
      return res.status(404).json({ error: 'Amenity not found.' });

    const amenity = amenityRows[0];
    const nights  = Math.max(
      1,
      Math.round(
        (new Date(check_out_date) - new Date(check_in_date)) / (1000 * 60 * 60 * 24)
      )
    );
    const totalAmount = parseFloat(amenity.price_min) * nights * parseInt(num_guests || 1);

    const [result] = await db.query(
      `INSERT INTO bookings
         (user_id, amenity_id, route_id, check_in_date, check_out_date,
          num_guests, total_amount, payment_method, special_requests)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        amenity_id,
        route_id || null,
        check_in_date,
        check_out_date,
        num_guests || 1,
        totalAmount,
        payment_method,
        special_requests || null,
      ]
    );

    res.status(201).json({
      message:    'Booking created successfully.',
      booking_id: result.insertId,
      total_amount: totalAmount,
      status:     'pending',
      note:       'Payment link will be sent to your email. Vendor has been notified.',
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

// GET /api/bookings/my – get current user's bookings
async function getMyBookings(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT b.*, a.name AS hotel_name, a.type AS hotel_type,
              m.name AS municipality_name
       FROM bookings b
       JOIN amenities a     ON b.amenity_id = a.id
       JOIN municipalities m ON a.municipality_id = m.id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

// GET /api/bookings/vendor – vendor sees their property bookings
async function getVendorBookings(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT b.*, u.name AS tourist_name, u.email AS tourist_email,
              a.name AS hotel_name
       FROM bookings b
       JOIN users    u ON b.user_id    = u.id
       JOIN amenities a ON b.amenity_id = a.id
       WHERE a.municipality_id IN (
         SELECT municipality_id FROM amenities WHERE id IN (
           SELECT amenity_id FROM bookings WHERE amenity_id IN (
             SELECT id FROM amenities WHERE municipality_id IN (
               SELECT municipality_id FROM amenities
               WHERE id IN (SELECT amenity_id FROM bookings)
             )
           )
         )
       )
       ORDER BY b.created_at DESC
       LIMIT 50`,
      []
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

// PATCH /api/bookings/:id/status – vendor confirms or cancels
async function updateBookingStatus(req, res) {
  const { id }     = req.params;
  const { status } = req.body;
  const allowed    = ['confirmed', 'cancelled', 'completed'];

  if (!allowed.includes(status))
    return res.status(400).json({ error: 'Invalid status value.' });

  try {
    await db.query('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);
    res.json({ message: `Booking ${status}.` });
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

module.exports = { createBooking, getMyBookings, getVendorBookings, updateBookingStatus };

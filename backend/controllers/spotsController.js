// backend/controllers/spotsController.js
const db = require('../config/db');

// GET /api/spots – all spots (with optional filters)
async function getAllSpots(req, res) {
  const { category, municipality_id, search } = req.query;
  let sql    = `SELECT s.*, m.name AS municipality_name
                FROM tourist_spots s
                JOIN municipalities m ON s.municipality_id = m.id
                WHERE s.is_active = 1`;
  const params = [];

  if (category)         { sql += ' AND s.category = ?';          params.push(category); }
  if (municipality_id)  { sql += ' AND s.municipality_id = ?';   params.push(municipality_id); }
  if (search)           { sql += ' AND s.name LIKE ?';           params.push(`%${search}%`); }

  sql += ' ORDER BY m.order_index, s.name';

  try {
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

// GET /api/spots/:id – single spot with nearby amenities
async function getSpotById(req, res) {
  const { id } = req.params;
  try {
    const [[spot]] = await db.query(
      `SELECT s.*, m.name AS municipality_name, m.latitude AS muni_lat, m.longitude AS muni_lng
       FROM tourist_spots s
       JOIN municipalities m ON s.municipality_id = m.id
       WHERE s.id = ?`,
      [id]
    );
    if (!spot) return res.status(404).json({ error: 'Spot not found.' });

    const [nearby] = await db.query(
      `SELECT * FROM amenities
       WHERE municipality_id = ? AND is_active = 1
       ORDER BY type`,
      [spot.municipality_id]
    );

    const [reviews] = await db.query(
      `SELECT r.*, u.name AS reviewer_name
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.spot_id = ?
       ORDER BY r.created_at DESC LIMIT 10`,
      [id]
    );

    res.json({ ...spot, nearby_amenities: nearby, reviews });
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

// POST /api/spots – admin adds a spot
async function createSpot(req, res) {
  const {
    municipality_id, name, description, category,
    entrance_fee, operating_hours, latitude, longitude, travel_tips,
  } = req.body;

  if (!municipality_id || !name || !category)
    return res.status(400).json({ error: 'municipality_id, name, and category are required.' });

  try {
    const [result] = await db.query(
      `INSERT INTO tourist_spots
         (municipality_id, name, description, category, entrance_fee,
          operating_hours, latitude, longitude, travel_tips)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [municipality_id, name, description, category, entrance_fee || 0,
       operating_hours, latitude, longitude, travel_tips]
    );
    res.status(201).json({ message: 'Spot created.', spot_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

// PUT /api/spots/:id – admin updates a spot
async function updateSpot(req, res) {
  const { id } = req.params;
  const fields  = req.body;
  const allowed = ['name','description','category','entrance_fee','operating_hours',
                   'latitude','longitude','travel_tips','is_active'];
  const updates = [];
  const values  = [];

  allowed.forEach(key => {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      values.push(fields[key]);
    }
  });

  if (updates.length === 0)
    return res.status(400).json({ error: 'No valid fields to update.' });

  values.push(id);
  try {
    await db.query(`UPDATE tourist_spots SET ${updates.join(', ')} WHERE id = ?`, values);
    res.json({ message: 'Spot updated.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

module.exports = { getAllSpots, getSpotById, createSpot, updateSpot };

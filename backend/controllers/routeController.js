// backend/controllers/routeController.js
// ─────────────────────────────────────────────────────────────
//  CORE FEATURE: Route + Cost Builder
//  Given a start and end municipality, this controller:
//   1. Finds all municipalities in between (by order_index)
//   2. Fetches all tourist spots per municipality
//   3. Fetches nearest hotels and restaurants
//   4. Calculates transport costs between each stop
//   5. Returns a full trip package with grand total
// ─────────────────────────────────────────────────────────────
const db = require('../config/db');

// Haversine formula – straight-line km between two lat/lng points
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// GET /api/routes/plan?from=1&to=16&persons=2&days=2&transport=jeepney
async function planRoute(req, res) {
  const {
    from,
    to,
    persons    = 1,
    days       = 1,
    transport  = 'jeepney',
  } = req.query;

  if (!from || !to)
    return res.status(400).json({ error: 'from and to municipality IDs are required.' });

  try {
    // 1. Get all municipalities in the route range (ordered)
    const [allMunicipalities] = await db.query(
      `SELECT * FROM municipalities
       WHERE order_index BETWEEN
         (SELECT order_index FROM municipalities WHERE id = ?)
         AND
         (SELECT order_index FROM municipalities WHERE id = ?)
       ORDER BY order_index ASC`,
      [from, to]
    );

    if (allMunicipalities.length === 0)
      return res.status(404).json({ error: 'No municipalities found for this route.' });

    // 2. For each municipality, fetch tourist spots and amenities
    const stops = [];
    let totalEntranceFees  = 0;
    let totalTransportCost = 0;
    let totalDistanceKm    = 0;
    let totalDurationMins  = 0;

    for (let i = 0; i < allMunicipalities.length; i++) {
      const muni = allMunicipalities[i];

      // Tourist spots in this municipality
      const [spots] = await db.query(
        `SELECT id, name, description, category, entrance_fee,
                operating_hours, latitude, longitude, travel_tips
         FROM tourist_spots
         WHERE municipality_id = ? AND is_active = 1
         ORDER BY category`,
        [muni.id]
      );

      // Nearest hotels & restaurants (up to 3 each)
      const [hotels] = await db.query(
        `SELECT id, name, type, address, price_min, price_max, latitude, longitude
         FROM amenities
         WHERE municipality_id = ? AND type IN ('hotel','resort')
         LIMIT 3`,
        [muni.id]
      );

      const [restaurants] = await db.query(
        `SELECT id, name, type, address, price_min, price_max
         FROM amenities
         WHERE municipality_id = ? AND type IN ('restaurant','food_court','night_market')
         LIMIT 3`,
        [muni.id]
      );

      // Entrance fees for this stop (sum × persons)
      const spotFees = spots.reduce((sum, s) => sum + parseFloat(s.entrance_fee || 0), 0);
      const stopEntranceCost = spotFees * parseInt(persons);
      totalEntranceFees += stopEntranceCost;

      // Transport cost FROM previous municipality
      let transportInfo = null;
      if (i > 0) {
        const prevMuni = allMunicipalities[i - 1];

        // Check if we have a record in transport_costs table
        const [tcRows] = await db.query(
          `SELECT * FROM transport_costs
           WHERE from_municipality_id = ? AND to_municipality_id = ? AND transport_type = ?
           LIMIT 1`,
          [prevMuni.id, muni.id, transport]
        );

        if (tcRows.length > 0) {
          const tc = tcRows[0];
          transportInfo = {
            type:         transport,
            cost_per_person: parseFloat(tc.cost_per_person),
            total_cost:   parseFloat(tc.cost_per_person) * parseInt(persons),
            duration_mins: tc.duration_mins,
            distance_km:  parseFloat(tc.distance_km),
          };
        } else {
          // Fallback: estimate from haversine distance
          const distKm = haversineKm(
            prevMuni.latitude, prevMuni.longitude,
            muni.latitude,     muni.longitude
          );
          const costPerPerson = Math.round(distKm * 2.5); // ₱2.50/km estimate
          transportInfo = {
            type:            transport,
            cost_per_person: costPerPerson,
            total_cost:      costPerPerson * parseInt(persons),
            duration_mins:   Math.round(distKm * 2),
            distance_km:     parseFloat(distKm.toFixed(2)),
            note:            'Estimated (no route record found)',
          };
        }

        totalTransportCost += transportInfo.total_cost;
        totalDistanceKm    += transportInfo.distance_km;
        totalDurationMins  += transportInfo.duration_mins;
      }

      stops.push({
        order:           i + 1,
        municipality:    { id: muni.id, name: muni.name, description: muni.description },
        tourist_spots:   spots,
        hotels,
        restaurants,
        entrance_cost:   stopEntranceCost,
        transport_from_previous: transportInfo,
      });
    }

    // 3. Recommend cheapest hotel along the route
    const [recommendedHotels] = await db.query(
      `SELECT a.*, m.name AS municipality_name
       FROM amenities a
       JOIN municipalities m ON a.municipality_id = m.id
       WHERE a.municipality_id IN (${allMunicipalities.map(() => '?').join(',')})
         AND a.type IN ('hotel','resort')
         AND a.is_active = 1
       ORDER BY a.price_min ASC
       LIMIT 5`,
      allMunicipalities.map(m => m.id)
    );

    // 4. Cost summary
    const estimatedFoodPerPerson = 500; // ₱500/person/day default
    const totalFoodCost = estimatedFoodPerPerson * parseInt(persons) * parseInt(days);

    const cheapestHotel = recommendedHotels[0];
    const estimatedHotelCost = cheapestHotel
      ? parseFloat(cheapestHotel.price_min) * parseInt(days)
      : 0;

    const grandTotal = totalEntranceFees + totalTransportCost + totalFoodCost + estimatedHotelCost;

    // 5. Build response
    res.json({
      route: {
        from: allMunicipalities[0].name,
        to:   allMunicipalities[allMunicipalities.length - 1].name,
        total_municipalities: allMunicipalities.length,
        total_distance_km:    parseFloat(totalDistanceKm.toFixed(2)),
        total_duration_mins:  totalDurationMins,
        total_duration_hrs:   parseFloat((totalDurationMins / 60).toFixed(1)),
      },
      trip_config: {
        persons:    parseInt(persons),
        days:       parseInt(days),
        transport,
      },
      stops,
      recommended_hotels: recommendedHotels,
      cost_summary: {
        entrance_fees:  parseFloat(totalEntranceFees.toFixed(2)),
        transport:      parseFloat(totalTransportCost.toFixed(2)),
        food_estimate:  parseFloat(totalFoodCost.toFixed(2)),
        hotel_estimate: parseFloat(estimatedHotelCost.toFixed(2)),
        grand_total:    parseFloat(grandTotal.toFixed(2)),
        note: 'Food estimate is ₱500/person/day. Hotel uses cheapest available along route.',
      },
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

// GET /api/routes/municipalities – list all for dropdowns
async function getMunicipalities(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT id, name, description, latitude, longitude FROM municipalities ORDER BY order_index'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

// POST /api/routes/save – save a generated route (requires auth)
async function saveRoute(req, res) {
  const { title, from, to, config, cost_summary } = req.body;
  const userId = req.user.id;

  try {
    const [result] = await db.query(
      `INSERT INTO trip_routes
         (user_id, title, start_municipality_id, end_municipality_id,
          total_distance_km, estimated_cost, num_persons, num_days)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        title || `Trip: ${from} → ${to}`,
        from,
        to,
        cost_summary.total_distance_km || 0,
        cost_summary.grand_total,
        config.persons,
        config.days,
      ]
    );
    res.status(201).json({ message: 'Route saved.', route_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Server error.', details: err.message });
  }
}

module.exports = { planRoute, getMunicipalities, saveRoute };

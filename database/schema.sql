-- ============================================================
--  IExplore Laguna – Database Schema
--  Web-Based Tourism Information and Booking System
--  Laguna State Polytechnic University – CCS Capstone
-- ============================================================

CREATE DATABASE IF NOT EXISTS iexplore_laguna;
USE iexplore_laguna;

-- ── USERS ──────────────────────────────────────────────────
CREATE TABLE users (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('tourist','vendor','admin') DEFAULT 'tourist',
  phone         VARCHAR(20),
  avatar_url    VARCHAR(255),
  is_verified   TINYINT(1)    DEFAULT 0,
  created_at    DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── MUNICIPALITIES ─────────────────────────────────────────
CREATE TABLE municipalities (
  id        INT PRIMARY KEY AUTO_INCREMENT,
  name      VARCHAR(100) NOT NULL,
  latitude  DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  description TEXT,
  order_index INT DEFAULT 0   -- for route ordering San Pablo→Calamba
);

INSERT INTO municipalities (name, latitude, longitude, description, order_index) VALUES
('San Pablo City',  14.0683, 121.3224, 'City of Seven Lakes, known for its natural lakes and night market.', 1),
('Nagcarlan',       14.1327, 121.4157, 'Known for its underground cemetery and historical churches.', 2),
('Liliw',           14.1283, 121.4383, 'Famous for its tsinelas (slippers) and cool climate.', 3),
('Majayjay',        14.1417, 121.4733, 'Home to Majayjay Falls and a centuries-old church.', 4),
('Pagsanjan',       14.2717, 121.4567, 'Famous for the Pagsanjan Falls and gorge boat rides.', 5),
('Lumban',          14.2983, 121.4717, 'Known for its embroidery, piña cloth, and Caliraya Lake.', 6),
('Paete',           14.3617, 121.4883, 'Wood carving capital of Asia.', 7),
('Pakil',           14.3783, 121.4867, 'Known for the Turumba Festival and colonial church.', 8),
('Pangil',          14.4017, 121.4750, 'Gateway town near Laguna de Bay shoreline.', 9),
('Siniloan',        14.4283, 121.4467, 'Known for its eco-park and Mt. Banahaw foothills.', 10),
('Famy',            14.4433, 121.4317, 'Small town known for its natural landscape and springs.', 11),
('Mabitac',         14.4283, 121.4117, 'Home to Mabitac River and scenic mountain views.', 12),
('Santa Maria',     14.4733, 121.4300, 'Known for its ecotourism sites near Sierra Madre.', 13),
('Magdalena',       14.2000, 121.4317, 'Home to Magdalena National High School and local festivals.', 14),
('Sta. Cruz',       14.2783, 121.4167, 'Capital of Laguna, major commercial and transit hub.', 15),
('Calamba City',    14.2117, 121.1650, 'Birthplace of Jose Rizal; home to hot spring resorts.', 16);

-- ── TOURIST SPOTS ──────────────────────────────────────────
CREATE TABLE tourist_spots (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  municipality_id  INT NOT NULL,
  name             VARCHAR(150) NOT NULL,
  description      TEXT,
  category         ENUM('nature','adventure','heritage','food','festival','scenic') NOT NULL,
  entrance_fee     DECIMAL(10,2) DEFAULT 0.00,
  operating_hours  VARCHAR(100),
  latitude         DECIMAL(10,7),
  longitude        DECIMAL(10,7),
  image_url        VARCHAR(255),
  travel_tips      TEXT,
  is_active        TINYINT(1) DEFAULT 1,
  created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (municipality_id) REFERENCES municipalities(id)
);

INSERT INTO tourist_spots (municipality_id, name, description, category, entrance_fee, operating_hours, latitude, longitude, travel_tips) VALUES
-- San Pablo City
(1, 'Seven Lakes of San Pablo', 'Seven natural crater lakes scattered around San Pablo: Bunot, Palakpakin, Muhikap, Pandin, Yambo, Calibato, and Sampaloc.', 'nature', 50.00, '6:00 AM - 6:00 PM', 14.0500, 121.3300, 'Best visited early morning. Rent a bamboo raft at Lake Pandin for a scenic experience.'),
(1, 'San Pablo City Night Market', 'Vibrant night market at the San Pablo City plaza area with local street food, delicacies, and crafts.', 'food', 0.00, '6:00 PM - 12:00 AM', 14.0683, 121.3224, 'Try the buko pie, longganisa, and fresh coconut products. Best on weekends.'),
(1, 'Lake Sampaloc', 'Largest of the Seven Lakes, located near the city center with picnic areas and a promenade.', 'scenic', 30.00, '5:00 AM - 9:00 PM', 14.0700, 121.3350, 'Walk the lakeside promenade at sunset for the best views.'),

-- Nagcarlan
(2, 'Nagcarlan Underground Cemetery', 'A national cultural treasure built in 1845 with a unique underground chapel and circular columbarium.', 'heritage', 50.00, '8:00 AM - 5:00 PM', 14.1327, 121.4157, 'Guided tours available. Visit the underground vault for a unique historical experience.'),

-- Pagsanjan
(5, 'Pagsanjan Falls', 'World-famous waterfalls reached by shooting the rapids on a native dugout canoe through a scenic gorge.', 'adventure', 700.00, '7:00 AM - 4:00 PM', 14.2717, 121.4567, 'Book a boat ride early. Bring a waterproof bag. The gorge experience is unmissable.'),
(5, 'Pagsanjan Gorge', 'Dramatic limestone gorge leading to the Pagsanjan Falls, one of the most scenic natural corridors in the Philippines.', 'scenic', 0.00, '7:00 AM - 5:00 PM', 14.2700, 121.4550, 'Included in the Pagsanjan Falls tour package.'),

-- Lumban
(6, 'Caliraya Lake', 'Man-made reservoir nestled in the mountains, popular for water sports, fishing, and lakeside resorts.', 'nature', 100.00, 'Open daily', 14.2983, 121.4717, 'Great for wakeboarding and kayaking. Several resorts line the lake shore.'),

-- Siniloan
(10, 'Mt. Banahaw Eco-Park', 'Sacred mountain and eco-park offering hiking trails, waterfalls, and spiritual sites revered by locals.', 'adventure', 300.00, '6:00 AM - 3:00 PM', 14.4283, 121.4467, 'Hire a local guide. Bring enough water and wear proper hiking shoes.'),

-- Calamba City
(16, 'Rizal Shrine Calamba', 'Birthplace and ancestral home of Philippine national hero Dr. Jose Rizal, now a museum and national shrine.', 'heritage', 50.00, '8:00 AM - 5:00 PM', 14.2117, 121.1650, 'Guided tours available. Museum has replica of Rizal family home and artifacts.'),
(16, 'Calamba Hot Springs Resorts', 'Calamba is known as the hot spring capital of Laguna with numerous resorts offering mineral-rich pools.', 'nature', 300.00, 'Open 24 hours (resort dependent)', 14.2200, 121.1600, 'Punta de Fabian and Aqua Tierra are popular choices. Book in advance on weekends.');

-- ── AMENITIES (Hotels, Restaurants, etc.) ──────────────────
CREATE TABLE amenities (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  municipality_id INT NOT NULL,
  name            VARCHAR(150) NOT NULL,
  type            ENUM('hotel','resort','restaurant','food_court','night_market','convenience') NOT NULL,
  address         TEXT,
  latitude        DECIMAL(10,7),
  longitude       DECIMAL(10,7),
  price_min       DECIMAL(10,2),
  price_max       DECIMAL(10,2),
  contact_number  VARCHAR(30),
  image_url       VARCHAR(255),
  is_active       TINYINT(1) DEFAULT 1,
  FOREIGN KEY (municipality_id) REFERENCES municipalities(id)
);

INSERT INTO amenities (municipality_id, name, type, address, latitude, longitude, price_min, price_max) VALUES
(1,  'Villa Escudero Resort',         'resort',      'Tiaong area near San Pablo', 14.0300, 121.3100, 4500.00, 8000.00),
(1,  'San Pablo Night Market',        'night_market', 'San Pablo City Plaza',       14.0683, 121.3224,   50.00,  300.00),
(1,  'Panciteria Antigua',            'restaurant',  'San Pablo City center',       14.0680, 121.3220,  150.00,  400.00),
(5,  'Sulo sa Nayon Inn',             'hotel',       'Pagsanjan town proper',       14.2710, 121.4560, 1800.00, 3500.00),
(5,  'Pagsanjan Falls Lodge',         'hotel',       'Near Pagsanjan Falls',        14.2720, 121.4570, 1200.00, 2500.00),
(6,  'Caliraya Spring Resort',        'resort',      'Lumban, Laguna',              14.2983, 121.4717, 1800.00, 4000.00),
(15, 'Sta. Cruz Town Hotels',         'hotel',       'Sta. Cruz, Laguna',           14.2783, 121.4167, 1000.00, 2500.00),
(16, 'Punta de Fabian Hot Springs',   'resort',      'Calamba City',                14.2200, 121.1610, 2500.00, 6000.00),
(16, 'Aqua Tierra Resort',            'resort',      'Calamba City',                14.2150, 121.1590, 1500.00, 4000.00),
(16, 'Isdaan Floating Restaurant',    'restaurant',  'Calamba City',                14.2100, 121.1650,  200.00,  600.00);

-- ── TRIP ROUTES ────────────────────────────────────────────
CREATE TABLE trip_routes (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  user_id       INT,
  title         VARCHAR(200),
  start_municipality_id INT NOT NULL,
  end_municipality_id   INT NOT NULL,
  total_distance_km     DECIMAL(8,2),
  total_duration_mins   INT,
  estimated_cost        DECIMAL(10,2),
  num_persons           INT DEFAULT 1,
  num_days              INT DEFAULT 1,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (start_municipality_id) REFERENCES municipalities(id),
  FOREIGN KEY (end_municipality_id)   REFERENCES municipalities(id)
);

-- ── ROUTE STOPS ────────────────────────────────────────────
CREATE TABLE route_stops (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  route_id       INT NOT NULL,
  spot_id        INT NOT NULL,
  stop_order     INT NOT NULL,
  travel_time_mins     INT,
  travel_distance_km   DECIMAL(8,2),
  transport_cost DECIMAL(10,2),
  FOREIGN KEY (route_id) REFERENCES trip_routes(id) ON DELETE CASCADE,
  FOREIGN KEY (spot_id)  REFERENCES tourist_spots(id)
);

-- ── BOOKINGS ───────────────────────────────────────────────
CREATE TABLE bookings (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  user_id         INT NOT NULL,
  amenity_id      INT NOT NULL,
  route_id        INT,
  check_in_date   DATE NOT NULL,
  check_out_date  DATE NOT NULL,
  num_guests      INT DEFAULT 1,
  total_amount    DECIMAL(10,2) NOT NULL,
  status          ENUM('pending','confirmed','cancelled','completed') DEFAULT 'pending',
  payment_method  ENUM('gcash','credit_card','bank_transfer') NOT NULL,
  payment_status  ENUM('unpaid','paid','refunded') DEFAULT 'unpaid',
  payment_ref     VARCHAR(100),
  special_requests TEXT,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(id),
  FOREIGN KEY (amenity_id) REFERENCES amenities(id),
  FOREIGN KEY (route_id)   REFERENCES trip_routes(id)
);

-- ── REVIEWS ────────────────────────────────────────────────
CREATE TABLE reviews (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  user_id    INT NOT NULL,
  spot_id    INT,
  amenity_id INT,
  rating     TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment    TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(id),
  FOREIGN KEY (spot_id)    REFERENCES tourist_spots(id),
  FOREIGN KEY (amenity_id) REFERENCES amenities(id)
);

-- ── TRANSPORT COSTS (between municipalities) ───────────────
CREATE TABLE transport_costs (
  id                   INT PRIMARY KEY AUTO_INCREMENT,
  from_municipality_id INT NOT NULL,
  to_municipality_id   INT NOT NULL,
  transport_type       ENUM('jeepney','bus','tricycle','private_car') NOT NULL,
  cost_per_person      DECIMAL(8,2) NOT NULL,
  duration_mins        INT,
  distance_km          DECIMAL(8,2),
  FOREIGN KEY (from_municipality_id) REFERENCES municipalities(id),
  FOREIGN KEY (to_municipality_id)   REFERENCES municipalities(id)
);

INSERT INTO transport_costs (from_municipality_id, to_municipality_id, transport_type, cost_per_person, duration_mins, distance_km) VALUES
(1,  2,  'jeepney', 25.00,  20,  12.0),
(2,  3,  'jeepney', 15.00,  10,   5.0),
(3,  4,  'jeepney', 20.00,  15,   8.0),
(4,  5,  'jeepney', 30.00,  25,  14.0),
(5,  6,  'jeepney', 20.00,  15,   9.0),
(6,  7,  'jeepney', 20.00,  15,   8.0),
(7,  8,  'jeepney', 15.00,  10,   5.0),
(8,  9,  'jeepney', 15.00,  10,   5.0),
(9,  10, 'jeepney', 20.00,  15,   7.0),
(10, 11, 'jeepney', 15.00,  10,   5.0),
(11, 12, 'jeepney', 15.00,  10,   4.0),
(12, 13, 'jeepney', 20.00,  15,   7.0),
(1,  16, 'bus',     60.00,  90,  55.0),
(5,  16, 'bus',     55.00,  75,  45.0),
(15, 16, 'bus',     50.00,  60,  35.0);

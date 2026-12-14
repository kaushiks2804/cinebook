-- ==============================================================================
-- CineBook Initial Seed Data - V2
-- ==============================================================================

-- 1. Roles
INSERT INTO roles (name) VALUES
    ('ROLE_USER'),
    ('ROLE_ADMIN');

-- 2. Genres
INSERT INTO genres (name) VALUES
    ('Action'),
    ('Sci-Fi'),
    ('Thriller'),
    ('Drama'),
    ('Adventure'),
    ('Crime'),
    ('Comedy'),
    ('Fantasy'),
    ('Animation'),
    ('Romance');

-- 3. Movies (Now Showing & Upcoming)
INSERT INTO movies (
    title, description, director, cast_members, language, duration_minutes,
    release_date, rating, poster_url, backdrop_url, trailer_url, status, is_featured
) VALUES
(
    'Eclipse of Solaris',
    'When a rogue gravitational wave threatens Earth''s outer orbital colonies, Commander Aria Vance leads a high-stakes mission beyond Saturn''s rings to reignite a dying relay station before communications collapse forever.',
    'Vikramaditya Rao',
    'Rhea Kapoor, Arjun Menon, Elena Rostova, Devansh Nair',
    'English',
    152,
    CURRENT_DATE - 12,
    8.9,
    'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'NOW_SHOWING',
    TRUE
),
(
    'Velvet Meridian',
    'Inside Mumbai''s high-stakes art restoration underworld, a master forger uncovers an encrypted ledger that links three rival syndicates to a heist planned during the monsoon eclipse.',
    'Zoya Farooqui',
    'Kabir Malhotra, Tara Deshmukh, Siddharth Iyer, Maya Lin',
    'Hindi',
    138,
    CURRENT_DATE - 7,
    8.5,
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'NOW_SHOWING',
    TRUE
),
(
    'The Last Cartographer',
    'An aging oceanographer and a runaway street musician sail across uncharted archipelago waters in search of a submerged library said to hold the lost melodies of a vanished civilization.',
    'Nandini Subramanian',
    'Karthikeya Varma, Meera Nair, Prakash Raj, Ananya Sen',
    'Tamil',
    144,
    CURRENT_DATE - 19,
    8.7,
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'NOW_SHOWING',
    TRUE
),
(
    'Neon Ronin: Sector 9',
    'In a rain-soaked cyberpunk megalopolis where memories are traded like currency, a disgraced cyber-detective fights through neon-lit skyscrapers to rescue his sister''s stolen consciousness.',
    'Kenji Takahashi',
    'Haruto Sato, Liam Vance, Priya Sharma, Sora Kimura',
    'English',
    131,
    CURRENT_DATE - 4,
    8.3,
    'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'NOW_SHOWING',
    FALSE
),
(
    'Monsoon Rhapsody',
    'Two estranged classical violinists reunite in a misty hill town for a heritage concert, rediscovering unspoken feelings over seven rainy evenings.',
    'Aarav Chatterjee',
    'Ishaan Bose, Kavya Krishnan, Rohini Hattangadi',
    'Hindi',
    126,
    CURRENT_DATE - 15,
    8.1,
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'NOW_SHOWING',
    FALSE
),
(
    'Deccan Thunder',
    'A fierce tactical rescue unit races across rugged mountain passes in southern India to intercept an armored convoy before midnight.',
    'Sandeep Reddy',
    'Vijay Teja, Rashmi Gowda, Rana Verma',
    'Telugu',
    149,
    CURRENT_DATE - 2,
    8.6,
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'NOW_SHOWING',
    FALSE
),
(
    'Chronos Protocol',
    'A quantum archivist discovers that altering a single 12-second broadcast from 1998 fractures the modern timeline, forcing her into an impossible paradox.',
    'Clara Sterling',
    'Maya Lin, Julian Mercer, Dev Patel',
    'English',
    142,
    CURRENT_DATE + 14,
    8.8,
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'UPCOMING',
    TRUE
),
(
    'Starlight Atelier',
    'An animated adventure following a young clockmaker''s apprentice who builds a mechanical bird capable of carrying wishes across the night sky.',
    'Hana Miyazaki',
    'Voice Cast: Emma Lin, Noah Kapoor, Mei Tanaka',
    'English',
    112,
    CURRENT_DATE + 25,
    8.4,
    'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'UPCOMING',
    FALSE
);

-- 4. Movie <-> Genre mapping
INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id FROM movies m, genres g
WHERE (m.title = 'Eclipse of Solaris' AND g.name IN ('Sci-Fi', 'Adventure', 'Thriller'))
   OR (m.title = 'Velvet Meridian' AND g.name IN ('Crime', 'Thriller', 'Drama'))
   OR (m.title = 'The Last Cartographer' AND g.name IN ('Adventure', 'Drama', 'Fantasy'))
   OR (m.title = 'Neon Ronin: Sector 9' AND g.name IN ('Action', 'Sci-Fi', 'Crime'))
   OR (m.title = 'Monsoon Rhapsody' AND g.name IN ('Romance', 'Drama'))
   OR (m.title = 'Deccan Thunder' AND g.name IN ('Action', 'Thriller'))
   OR (m.title = 'Chronos Protocol' AND g.name IN ('Sci-Fi', 'Thriller'))
   OR (m.title = 'Starlight Atelier' AND g.name IN ('Animation', 'Fantasy', 'Adventure'));

-- 5. Theatres
INSERT INTO theatres (name, city, address, phone, active) VALUES
    ('CineBook IMAX Phoenix', 'Mumbai', 'High Street Phoenix, Lower Parel, Mumbai 400013', '+91-22-4090-1100', TRUE),
    ('CineBook Luxe Orion', 'Bengaluru', 'Orion Mall, Brigade Gateway, Rajajinagar, Bengaluru 560055', '+91-80-4122-8800', TRUE),
    ('CineBook Select Citywalk', 'Delhi', 'Select Citywalk, Saket District Centre, New Delhi 110017', '+91-11-4055-7700', TRUE),
    ('CineBook Jubilee Multiplex', 'Hyderabad', 'Road No. 36, Jubilee Hills, Hyderabad 500033', '+91-40-4012-5500', TRUE);

-- 6. Screens (2 screens per theatre = 8 screens, 96 seats each)
INSERT INTO screens (theatre_id, name, screen_type, total_seats, active)
SELECT id, 'Screen 1 - IMAX Laser', 'IMAX LASER', 96, TRUE FROM theatres WHERE name = 'CineBook IMAX Phoenix'
UNION ALL
SELECT id, 'Screen 2 - Dolby Atmos', 'DOLBY ATMOS', 96, TRUE FROM theatres WHERE name = 'CineBook IMAX Phoenix'
UNION ALL
SELECT id, 'Audi 1 - Onyx LED', 'ONYX LED', 96, TRUE FROM theatres WHERE name = 'CineBook Luxe Orion'
UNION ALL
SELECT id, 'Audi 2 - Gold Class', 'GOLD CLASS', 96, TRUE FROM theatres WHERE name = 'CineBook Luxe Orion'
UNION ALL
SELECT id, 'Screen 1 - 4DX', '4DX', 96, TRUE FROM theatres WHERE name = 'CineBook Select Citywalk'
UNION ALL
SELECT id, 'Screen 2 - Premiere', 'PREMIERE', 96, TRUE FROM theatres WHERE name = 'CineBook Select Citywalk'
UNION ALL
SELECT id, 'Screen 1 - EPIQ', 'EPIQ', 96, TRUE FROM theatres WHERE name = 'CineBook Jubilee Multiplex'
UNION ALL
SELECT id, 'Screen 2 - Atmos', 'DOLBY ATMOS', 96, TRUE FROM theatres WHERE name = 'CineBook Jubilee Multiplex';

-- 7. Seats (Rows A-H, 12 seats per row = 96 seats per screen)
-- Rows A-C = SILVER, D-F = GOLD, G-H = PLATINUM
INSERT INTO seats (screen_id, row_label, seat_number, seat_code, category, active)
SELECT
    s.id,
    r.row_label,
    n.seat_num,
    r.row_label || n.seat_num::TEXT,
    CASE
        WHEN r.row_label IN ('A', 'B', 'C') THEN 'SILVER'
        WHEN r.row_label IN ('D', 'E', 'F') THEN 'GOLD'
        ELSE 'PLATINUM'
    END,
    TRUE
FROM screens s
CROSS JOIN (VALUES ('A'), ('B'), ('C'), ('D'), ('E'), ('F'), ('G'), ('H')) AS r(row_label)
CROSS JOIN generate_series(1, 12) AS n(seat_num);

-- 8. Shows for TODAY through TODAY + 4 days (non-overlapping per screen)
-- Screen 1 of each theatre: 10:00, 14:00, 18:00, 21:30
-- Screen 2 of each theatre: 11:00, 15:00, 19:00, 22:15
INSERT INTO shows (movie_id, screen_id, show_date, start_time, end_time, silver_price, gold_price, platinum_price, status)
SELECT
    m.id,
    sc.id,
    CURRENT_DATE + d.day_offset,
    slot.start_time,
    slot.end_time,
    slot.silver_price,
    slot.gold_price,
    slot.platinum_price,
    'SCHEDULED'
FROM generate_series(0, 4) AS d(day_offset)
CROSS JOIN screens sc
CROSS JOIN LATERAL (
    VALUES
        (1, TIME '10:00:00', TIME '12:40:00', 220.00, 340.00, 520.00),
        (2, TIME '14:15:00', TIME '16:55:00', 250.00, 380.00, 560.00),
        (3, TIME '18:30:00', TIME '21:10:00', 280.00, 420.00, 620.00),
        (4, TIME '21:45:00', TIME '23:59:00', 280.00, 420.00, 620.00)
) AS slot(slot_idx, start_time, end_time, silver_price, gold_price, platinum_price)
JOIN movies m ON m.status = 'NOW_SHOWING'
WHERE m.id = ((sc.id + slot.slot_idx + d.day_offset) % 6) + 1;

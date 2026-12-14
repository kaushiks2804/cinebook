-- ==============================================================================
-- CineBook Recent Blockbuster Movies & Additional Screens/Shows - V3
-- ==============================================================================

-- 1. Insert recent popular & upcoming theatrical releases
INSERT INTO movies (
    title, description, director, cast_members, language, duration_minutes,
    release_date, rating, poster_url, backdrop_url, trailer_url, status, is_featured
) VALUES
(
    'Dune: Part Two',
    'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family, facing a choice between the love of his life and the fate of the known universe.',
    'Denis Villeneuve',
    'Timothee Chalamet, Zendaya, Rebecca Ferguson, Javier Bardem, Austin Butler',
    'English',
    166,
    CURRENT_DATE - 20,
    9.0,
    'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1547234935-80c7145ec969?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=Way9Dexny3w',
    'NOW_SHOWING',
    TRUE
),
(
    'Avatar: Fire and Ash',
    'Jake Sully and Neytiri journey beyond the reefs of Pandora to confront the volcanic Ash People, an aggressive Na''vi clan led by Varang, as new threats test the fragile balance of Eywa.',
    'James Cameron',
    'Sam Worthington, Zoe Saldana, Sigourney Weaver, Stephen Lang, Oona Chaplin',
    'English',
    192,
    CURRENT_DATE - 3,
    8.9,
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=d9MyW72ELq0',
    'NOW_SHOWING',
    TRUE
),
(
    'Mission: Impossible - The Final Reckoning',
    'Ethan Hunt and his IMF team race across continents and deep beneath the Arctic ice to neutralize the rogue AI known as The Entity before global defense networks fall.',
    'Christopher McQuarrie',
    'Tom Cruise, Hayley Atwell, Ving Rhames, Simon Pegg, Rebecca Ferguson',
    'English',
    163,
    CURRENT_DATE - 8,
    8.7,
    'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=avz06PDqDbM',
    'NOW_SHOWING',
    TRUE
),
(
    'Pushpa 2: The Rule',
    'Pushpa Raj expands his red sandalwood syndicate across international borders while locking horns with ruthless police officer Bhanwar Singh Shekhawat in an explosive clash of ego and power.',
    'Sukumar',
    'Allu Arjun, Rashmika Mandanna, Fahadh Faasil, Jagapathi Babu',
    'Telugu',
    185,
    CURRENT_DATE - 10,
    8.5,
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=g3JUbgOHgdw',
    'NOW_SHOWING',
    TRUE
),
(
    'Chhaava',
    'An epic historical drama chronicling the extraordinary courage, military brilliance, and sacrifice of Chhatrapati Sambhaji Maharaj in defending the Maratha empire.',
    'Laxman Utekar',
    'Vicky Kaushal, Rashmika Mandanna, Akshaye Khanna, Ashutosh Rana',
    'Hindi',
    161,
    CURRENT_DATE - 14,
    8.8,
    'https://images.unsplash.com/photo-1533613220915-609f661a6fe1?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=77vRyWNqooM',
    'NOW_SHOWING',
    FALSE
),
(
    'Kalki 2898 AD',
    'In a dystopian 29th-century Kashi ruled by a totalitarian Complex, a bounty hunter''s quest collides with ancient prophecies and warriors protecting the dawn of a new age.',
    'Nag Ashwin',
    'Prabhas, Amitabh Bachchan, Kamal Haasan, Deepika Padukone, Disha Patani',
    'Telugu',
    181,
    CURRENT_DATE - 18,
    8.6,
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=y1-w1kUGuz8',
    'NOW_SHOWING',
    FALSE
),
(
    'Superman',
    'Clark Kent reconciles his Kryptonian heritage with his human upbringing in Smallville as truth, justice, and hope are tested in a cynical modern world.',
    'James Gunn',
    'David Corenswet, Rachel Brosnahan, Nicholas Hoult, Nathan Fillion',
    'English',
    138,
    CURRENT_DATE - 5,
    8.6,
    'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=uhUht6vAsMY',
    'NOW_SHOWING',
    FALSE
),
(
    'Coolie',
    'A former port union leader with a buried past confronts a ruthless gold smuggling syndicate across Chennai''s docks in a high-octane action thriller.',
    'Lokesh Kanagaraj',
    'Rajinikanth, Nagarjuna, Upendra, Shruti Haasan, Soubin Shahir',
    'Tamil',
    155,
    CURRENT_DATE - 6,
    8.4,
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=qeVfT2iLiu0',
    'NOW_SHOWING',
    FALSE
),
(
    'Avengers: Doomsday',
    'Earth''s Mightiest Heroes face an unprecedented multiversal crisis as Victor Von Doom emerges with a plan that threatens every reality in existence.',
    'Anthony Russo, Joe Russo',
    'Robert Downey Jr., Pedro Pascal, Vanessa Kirby, Chris Hemsworth, Anthony Mackie',
    'English',
    165,
    CURRENT_DATE + 18,
    9.1,
    'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=6ZfuNTqbHE8',
    'UPCOMING',
    TRUE
),
(
    'The Odyssey',
    'After the fall of Troy, Odysseus embarks on a perilous ten-year voyage across mythical seas, outwitting monsters and gods to return home to Ithaca.',
    'Christopher Nolan',
    'Matt Damon, Tom Holland, Anne Hathaway, Zendaya, Charlize Theron',
    'English',
    158,
    CURRENT_DATE + 30,
    8.9,
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80',
    'https://www.youtube.com/watch?v=way9Dexny3w',
    'UPCOMING',
    FALSE
);

-- 2. Map genres for the newly added movies
INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id FROM movies m, genres g
WHERE (m.title = 'Dune: Part Two' AND g.name IN ('Sci-Fi', 'Adventure', 'Drama'))
   OR (m.title = 'Avatar: Fire and Ash' AND g.name IN ('Sci-Fi', 'Adventure', 'Action'))
   OR (m.title = 'Mission: Impossible - The Final Reckoning' AND g.name IN ('Action', 'Thriller', 'Adventure'))
   OR (m.title = 'Pushpa 2: The Rule' AND g.name IN ('Action', 'Crime', 'Drama'))
   OR (m.title = 'Chhaava' AND g.name IN ('Drama', 'Action'))
   OR (m.title = 'Kalki 2898 AD' AND g.name IN ('Sci-Fi', 'Action', 'Fantasy'))
   OR (m.title = 'Superman' AND g.name IN ('Action', 'Sci-Fi', 'Adventure'))
   OR (m.title = 'Coolie' AND g.name IN ('Action', 'Thriller', 'Crime'))
   OR (m.title = 'Avengers: Doomsday' AND g.name IN ('Action', 'Sci-Fi', 'Adventure'))
   OR (m.title = 'The Odyssey' AND g.name IN ('Adventure', 'Drama', 'Fantasy'));

-- 3. Add 2 additional screens per theatre to host the new recent movies
INSERT INTO screens (theatre_id, name, screen_type, total_seats, active)
SELECT id, 'Screen 3 - Premiere Luxe', 'DOLBY ATMOS', 96, TRUE FROM theatres
UNION ALL
SELECT id, 'Screen 4 - CineBook Gold', 'GOLD CLASS', 96, TRUE FROM theatres;

-- 4. Generate 96 seats (Rows A-H, 12 per row) for the newly added screens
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
CROSS JOIN generate_series(1, 12) AS n(seat_num)
WHERE s.name IN ('Screen 3 - Premiere Luxe', 'Screen 4 - CineBook Gold');

-- 5. Schedule bookable shows for all 8 newly added NOW_SHOWING movies across TODAY..TODAY+5
WITH recent_now_showing AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY id) - 1 AS idx
    FROM movies
    WHERE status = 'NOW_SHOWING'
      AND title IN (
          'Dune: Part Two',
          'Avatar: Fire and Ash',
          'Mission: Impossible - The Final Reckoning',
          'Pushpa 2: The Rule',
          'Chhaava',
          'Kalki 2898 AD',
          'Superman',
          'Coolie'
      )
),
new_screens AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS sc_idx
    FROM screens
    WHERE name IN ('Screen 3 - Premiere Luxe', 'Screen 4 - CineBook Gold')
)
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
FROM generate_series(0, 5) AS d(day_offset)
CROSS JOIN new_screens sc
CROSS JOIN LATERAL (
    VALUES
        (0, TIME '09:30:00', TIME '12:55:00', 240.00, 360.00, 540.00),
        (1, TIME '13:30:00', TIME '16:55:00', 260.00, 390.00, 580.00),
        (2, TIME '17:30:00', TIME '20:55:00', 290.00, 440.00, 650.00),
        (3, TIME '21:00:00', TIME '23:55:00', 290.00, 440.00, 650.00)
) AS slot(slot_idx, start_time, end_time, silver_price, gold_price, platinum_price)
JOIN recent_now_showing m ON m.idx = ((sc.sc_idx + slot.slot_idx + d.day_offset) % 8);

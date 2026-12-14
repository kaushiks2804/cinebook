-- ==============================================================================
-- CineBook Database Schema (PostgreSQL) - V1
-- ==============================================================================

CREATE TABLE roles (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users (email);

CREATE TABLE user_roles (
    user_id BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    role_id BIGINT NOT NULL REFERENCES roles (id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE genres (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE movies (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    director VARCHAR(120) NOT NULL,
    cast_members VARCHAR(500) NOT NULL,
    language VARCHAR(60) NOT NULL,
    duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
    release_date DATE NOT NULL,
    rating NUMERIC(3, 1) NOT NULL DEFAULT 0.0 CHECK (rating >= 0.0 AND rating <= 10.0),
    poster_url VARCHAR(500) NOT NULL,
    backdrop_url VARCHAR(500) NOT NULL,
    trailer_url VARCHAR(500),
    status VARCHAR(30) NOT NULL CHECK (status IN ('NOW_SHOWING', 'UPCOMING', 'ARCHIVED')),
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_movies_status_release ON movies (status, release_date);
CREATE INDEX idx_movies_language ON movies (language);

CREATE TABLE movie_genres (
    movie_id BIGINT NOT NULL REFERENCES movies (id) ON DELETE CASCADE,
    genre_id BIGINT NOT NULL REFERENCES genres (id) ON DELETE CASCADE,
    PRIMARY KEY (movie_id, genre_id)
);

CREATE TABLE theatres (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    city VARCHAR(100) NOT NULL,
    address VARCHAR(300) NOT NULL,
    phone VARCHAR(25) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_theatre_name_city UNIQUE (name, city)
);

CREATE INDEX idx_theatres_city ON theatres (city);

CREATE TABLE screens (
    id BIGSERIAL PRIMARY KEY,
    theatre_id BIGINT NOT NULL REFERENCES theatres (id) ON DELETE CASCADE,
    name VARCHAR(80) NOT NULL,
    screen_type VARCHAR(60) NOT NULL DEFAULT 'STANDARD',
    total_seats INTEGER NOT NULL DEFAULT 0 CHECK (total_seats >= 0),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_screen_theatre_name UNIQUE (theatre_id, name)
);

CREATE INDEX idx_screens_theatre ON screens (theatre_id);

CREATE TABLE seats (
    id BIGSERIAL PRIMARY KEY,
    screen_id BIGINT NOT NULL REFERENCES screens (id) ON DELETE CASCADE,
    row_label VARCHAR(5) NOT NULL,
    seat_number INTEGER NOT NULL CHECK (seat_number > 0),
    seat_code VARCHAR(12) NOT NULL,
    category VARCHAR(20) NOT NULL CHECK (category IN ('SILVER', 'GOLD', 'PLATINUM')),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_seat_screen_code UNIQUE (screen_id, seat_code)
);

CREATE INDEX idx_seats_screen ON seats (screen_id);

CREATE TABLE shows (
    id BIGSERIAL PRIMARY KEY,
    movie_id BIGINT NOT NULL REFERENCES movies (id) ON DELETE RESTRICT,
    screen_id BIGINT NOT NULL REFERENCES screens (id) ON DELETE RESTRICT,
    show_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    silver_price NUMERIC(10, 2) NOT NULL CHECK (silver_price > 0),
    gold_price NUMERIC(10, 2) NOT NULL CHECK (gold_price > 0),
    platinum_price NUMERIC(10, 2) NOT NULL CHECK (platinum_price > 0),
    status VARCHAR(25) NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'CANCELLED', 'COMPLETED')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_shows_movie_date ON shows (movie_id, show_date);
CREATE INDEX idx_shows_screen_date_time ON shows (screen_id, show_date, start_time);

CREATE TABLE bookings (
    id BIGSERIAL PRIMARY KEY,
    booking_reference VARCHAR(40) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    show_id BIGINT NOT NULL REFERENCES shows (id) ON DELETE RESTRICT,
    status VARCHAR(25) NOT NULL CHECK (status IN ('PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'EXPIRED', 'FAILED')),
    ticket_subtotal NUMERIC(10, 2) NOT NULL CHECK (ticket_subtotal >= 0),
    convenience_fee NUMERIC(10, 2) NOT NULL CHECK (convenience_fee >= 0),
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    expires_at TIMESTAMP,
    qr_payload VARCHAR(500),
    booked_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_bookings_user ON bookings (user_id);
CREATE INDEX idx_bookings_show ON bookings (show_id);
CREATE INDEX idx_bookings_status_expires ON bookings (status, expires_at);

CREATE TABLE booking_seats (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL REFERENCES bookings (id) ON DELETE CASCADE,
    show_id BIGINT NOT NULL REFERENCES shows (id) ON DELETE RESTRICT,
    seat_id BIGINT NOT NULL REFERENCES seats (id) ON DELETE RESTRICT,
    price_at_booking NUMERIC(10, 2) NOT NULL CHECK (price_at_booking > 0),
    seat_status VARCHAR(20) NOT NULL CHECK (seat_status IN ('HELD', 'BOOKED', 'RELEASED'))
);

CREATE INDEX idx_booking_seats_booking ON booking_seats (booking_id);
CREATE INDEX idx_booking_seats_show ON booking_seats (show_id);

-- Prevents two users from holding or booking the same seat for the same show simultaneously
CREATE UNIQUE INDEX uq_booking_seats_active_show_seat
    ON booking_seats (show_id, seat_id)
    WHERE seat_status IN ('HELD', 'BOOKED');

CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE REFERENCES bookings (id) ON DELETE CASCADE,
    transaction_reference VARCHAR(60) NOT NULL UNIQUE,
    payment_method VARCHAR(25) NOT NULL CHECK (payment_method IN ('UPI', 'CARD', 'NET_BANKING')),
    masked_account VARCHAR(80),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
    status VARCHAR(25) NOT NULL CHECK (status IN ('INITIATED', 'SUCCESS', 'FAILED', 'REFUNDED')),
    gateway_message VARCHAR(255),
    paid_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cancellations (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE REFERENCES bookings (id) ON DELETE CASCADE,
    cancelled_by BIGINT NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    reason VARCHAR(300) NOT NULL,
    refund_amount NUMERIC(10, 2) NOT NULL CHECK (refund_amount >= 0),
    refund_status VARCHAR(25) NOT NULL CHECK (refund_status IN ('PENDING', 'PROCESSED', 'NOT_APPLICABLE')),
    cancelled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

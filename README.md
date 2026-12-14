# CineBook — Full-Stack Movie Ticket Booking Platform

CineBook is a production-style, full-stack movie ticket booking platform built with **React**, **Tailwind CSS**, **Spring Boot 3**, **Spring Security (JWT)**, **Spring Data JPA / Hibernate**, **Flyway**, and **PostgreSQL**.

---

## Architecture Overview

- **Frontend (`frontend/`)**: React 18 SPA styled with a dark cinematic theme (`#090B10`, `#161B28`, crimson `#E50914`, gold `#F5C518`), Axios JWT interceptors, protected user/admin routes, interactive Silver/Gold/Platinum seat map, simulated payment checkout, printable/downloadable QR digital tickets, and a full Admin Portal.
- **Backend (`backend/`)**: Clean layered Spring Boot architecture (`config`, `controller`, `service`, `repository`, `entity`, `dto`, `security`, `exception`, `mapper`, `validation`).
- **Concurrency & Seat Consistency**:
  - Seat reservations acquire `PESSIMISTIC_WRITE` row locks in deterministic ID order.
  - PostgreSQL enforces a partial unique index `uq_booking_seats_active_show_seat` on `(show_id, seat_id) WHERE seat_status IN ('HELD', 'BOOKED')` to prevent double-booking under race conditions.
  - Bookings enter a `PENDING_PAYMENT` hold (default 10 minutes); expired holds and failed payments automatically release held seats.
- **Modular Simulated Payment Gateway**: `PaymentGateway` interface implemented by `SimulatedPaymentService` (supports UPI, Card, Net Banking, and a test failure toggle). No real financial transactions occur.

---

## Prerequisites

- **Java 17+** (verified with OpenJDK 17.0.12)
- **Node.js 18+** & npm (verified with Node v24.15.0)
- **PostgreSQL 15+** (verified with PostgreSQL 17.12)
- **Maven 3.9+** (or the cached Maven binary in `~/.m2/wrapper/dists`)

---

## 1. PostgreSQL Database Setup

Start PostgreSQL and create the `cinebook` database:

```sql
CREATE DATABASE cinebook;
```

Default datasource settings in [`backend/src/main/resources/application.properties`](backend/src/main/resources/application.properties):

```properties
spring.datasource.url=${DB_URL:jdbc:postgresql://localhost:5432/cinebook}
spring.datasource.username=${DB_USERNAME:postgres}
spring.datasource.password=${DB_PASSWORD:postgres}
```

Override via environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`) if needed.

On first startup, Flyway automatically executes:
- `V1__init_schema.sql` — creates all 14 tables, foreign keys, constraints, and indexes.
- `V2__seed_data.sql` — seeds roles, genres, 8 curated movies, 4 flagship theatres across Mumbai, Bengaluru, Delhi, and Hyderabad, 8 screens, 768 seats (Silver/Gold/Platinum), and multi-day scheduled shows.
- `DataInitializer.java` — seeds the default admin/demo user accounts and a sample confirmed booking.

---

## 2. Running the Backend (Spring Boot)

```powershell
cd backend
# If `mvn` is on PATH:
mvn spring-boot:run
```

Or run the packaged JAR after building:

```powershell
mvn clean package
java -jar target/cinebook-backend-1.0.0.jar
```

- **Backend API Base URL**: `http://localhost:8081/api`
- **Swagger / OpenAPI UI**: `http://localhost:8081/swagger-ui.html`

---

## 3. Running the Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

- **Frontend App URL**: `http://localhost:5173` (proxies `/api` and `/uploads` to `http://localhost:8081`)

For a production bundle:

```powershell
npm run build
```

---

## 4. Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@cinebook.com` | `Admin@123` |
| **User** | `alex@cinebook.com` | `User@123` |

---

## 5. Running Tests

Backend JUnit 5 + Mockito + Spring Security integration tests run against an isolated H2 PostgreSQL-compatibility profile (`application-test.properties`):

```powershell
cd backend
mvn test
```

Test suites include:
- `AuthServiceTest` — registration, BCrypt hashing, duplicate email conflicts, JWT login, password change.
- `MovieServiceTest` — movie creation, genre resolution, filtering/sorting, 404 handling.
- `TheatreAndShowServiceTest` — screen seat grid generation, overlapping show rejection, seat availability map.
- `BookingServiceTest` — seat locking, 8-seat limit, simultaneous booking conflict, payment success/failure seat release, ownership check, cancellation & 85% refund calculation.
- `SecurityAndValidationIntegrationTest` — 401 unauthenticated checks, 403/200 RBAC checks, Bean Validation error responses.

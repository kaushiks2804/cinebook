package com.cinebook.repository;

import com.cinebook.entity.Booking;
import com.cinebook.entity.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("""
            SELECT DISTINCT b FROM Booking b
            JOIN FETCH b.user u
            JOIN FETCH b.show s
            JOIN FETCH s.movie m
            JOIN FETCH s.screen sc
            JOIN FETCH sc.theatre t
            LEFT JOIN FETCH b.payment p
            LEFT JOIN FETCH b.cancellation c
            WHERE b.id = :id
            """)
    Optional<Booking> findByIdWithDetails(@Param("id") Long id);

    @Query("""
            SELECT DISTINCT b FROM Booking b
            JOIN FETCH b.show s
            JOIN FETCH s.movie m
            JOIN FETCH s.screen sc
            JOIN FETCH sc.theatre t
            LEFT JOIN FETCH b.payment p
            LEFT JOIN FETCH b.cancellation c
            WHERE b.user.id = :userId
            ORDER BY b.createdAt DESC
            """)
    List<Booking> findByUserIdWithDetails(@Param("userId") Long userId);

    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.user u
            JOIN FETCH b.show s
            JOIN FETCH s.movie m
            JOIN FETCH s.screen sc
            JOIN FETCH sc.theatre t
            LEFT JOIN FETCH b.payment p
            LEFT JOIN FETCH b.cancellation c
            WHERE (LOWER(b.bookingReference) LIKE :pattern
                   OR LOWER(u.email) LIKE :pattern
                   OR LOWER(m.title) LIKE :pattern)
            ORDER BY b.createdAt DESC
            """)
    List<Booking> findAdminBookingsByPattern(@Param("pattern") String pattern);

    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.user u
            JOIN FETCH b.show s
            JOIN FETCH s.movie m
            JOIN FETCH s.screen sc
            JOIN FETCH sc.theatre t
            LEFT JOIN FETCH b.payment p
            LEFT JOIN FETCH b.cancellation c
            WHERE b.status = :status
              AND (LOWER(b.bookingReference) LIKE :pattern
                   OR LOWER(u.email) LIKE :pattern
                   OR LOWER(m.title) LIKE :pattern)
            ORDER BY b.createdAt DESC
            """)
    List<Booking> findAdminBookingsByPatternAndStatus(
            @Param("pattern") String pattern,
            @Param("status") BookingStatus status
    );

    @Query("""
            SELECT b FROM Booking b
            WHERE b.status = com.cinebook.entity.enums.BookingStatus.PENDING_PAYMENT
              AND b.expiresAt < :now
            """)
    List<Booking> findExpiredPendingBookings(@Param("now") LocalDateTime now);

    long countByStatus(BookingStatus status);

    @Query("""
            SELECT m.id, m.title, m.posterUrl, COUNT(b.id), COALESCE(SUM(b.totalAmount), 0)
            FROM Booking b
            JOIN b.show s
            JOIN s.movie m
            WHERE b.status = com.cinebook.entity.enums.BookingStatus.CONFIRMED
            GROUP BY m.id, m.title, m.posterUrl
            ORDER BY COUNT(b.id) DESC
            """)
    List<Object[]> findPopularMoviesStats();
}

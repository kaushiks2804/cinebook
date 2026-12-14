package com.cinebook.repository;

import com.cinebook.entity.BookingSeat;
import com.cinebook.entity.enums.BookingSeatStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface BookingSeatRepository extends JpaRepository<BookingSeat, Long> {

    @Query("""
            SELECT bs.seat.id FROM BookingSeat bs
            WHERE bs.show.id = :showId
              AND (
                   bs.seatStatus = com.cinebook.entity.enums.BookingSeatStatus.BOOKED
                   OR (bs.seatStatus = com.cinebook.entity.enums.BookingSeatStatus.HELD
                       AND bs.booking.expiresAt > :now)
              )
            """)
    List<Long> findOccupiedSeatIdsByShowId(@Param("showId") Long showId, @Param("now") LocalDateTime now);

    @Query("""
            SELECT bs FROM BookingSeat bs
            WHERE bs.show.id = :showId
              AND bs.seat.id IN :seatIds
              AND bs.seatStatus IN :statuses
            """)
    List<BookingSeat> findActiveConflicts(
            @Param("showId") Long showId,
            @Param("seatIds") List<Long> seatIds,
            @Param("statuses") List<BookingSeatStatus> statuses
    );

    List<BookingSeat> findByBookingId(Long bookingId);
}

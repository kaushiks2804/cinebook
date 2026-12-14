package com.cinebook.repository;

import com.cinebook.entity.Seat;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByScreenIdAndActiveTrueOrderByRowLabelAscSeatNumberAsc(Long screenId);

    List<Seat> findByScreenIdOrderByRowLabelAscSeatNumberAsc(Long screenId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT s FROM Seat s
            WHERE s.id IN :seatIds
              AND s.screen.id = :screenId
              AND s.active = true
            ORDER BY s.id ASC
            """)
    List<Seat> findAllByIdInAndScreenIdForUpdate(
            @Param("seatIds") List<Long> seatIds,
            @Param("screenId") Long screenId
    );

    void deleteByScreenId(Long screenId);
}

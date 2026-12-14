package com.cinebook.repository;

import com.cinebook.entity.Show;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface ShowRepository extends JpaRepository<Show, Long>, JpaSpecificationExecutor<Show> {

    @Override
    @EntityGraph(attributePaths = {"movie", "screen", "screen.theatre"})
    List<Show> findAll(Specification<Show> spec, Sort sort);

    @Query("""
            SELECT s FROM Show s
            JOIN FETCH s.movie m
            JOIN FETCH s.screen sc
            JOIN FETCH sc.theatre t
            ORDER BY s.showDate DESC, s.startTime ASC
            """)
    List<Show> findAllWithDetails();

    @Query("""
            SELECT s FROM Show s
            WHERE s.screen.id = :screenId
              AND s.showDate = :showDate
              AND s.status = com.cinebook.entity.enums.ShowStatus.SCHEDULED
              AND (:excludeId IS NULL OR s.id <> :excludeId)
              AND s.startTime < :endTime
              AND s.endTime > :startTime
            """)
    List<Show> findOverlappingShows(
            @Param("screenId") Long screenId,
            @Param("showDate") LocalDate showDate,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("excludeId") Long excludeId
    );
}

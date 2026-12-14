package com.cinebook.repository;

import com.cinebook.entity.Theatre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TheatreRepository extends JpaRepository<Theatre, Long> {
    List<Theatre> findByCityIgnoreCaseAndActiveTrueOrderByNameAsc(String city);
    List<Theatre> findByActiveTrueOrderByCityAscNameAsc();
    boolean existsByNameIgnoreCaseAndCityIgnoreCase(String name, String city);

    @Query("SELECT DISTINCT t.city FROM Theatre t WHERE t.active = true ORDER BY t.city ASC")
    List<String> findDistinctActiveCities();
}

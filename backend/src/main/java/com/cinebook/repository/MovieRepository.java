package com.cinebook.repository;

import com.cinebook.entity.Movie;
import com.cinebook.entity.enums.MovieStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MovieRepository extends JpaRepository<Movie, Long>, JpaSpecificationExecutor<Movie> {

    List<Movie> findByStatusAndFeaturedTrueOrderByRatingDesc(MovieStatus status);

    @Query("SELECT DISTINCT m.language FROM Movie m ORDER BY m.language ASC")
    List<String> findDistinctLanguages();
}

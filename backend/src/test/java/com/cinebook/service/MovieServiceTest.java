package com.cinebook.service;

import com.cinebook.dto.movie.MovieRequest;
import com.cinebook.dto.movie.MovieResponse;
import com.cinebook.entity.Genre;
import com.cinebook.entity.Movie;
import com.cinebook.entity.enums.MovieStatus;
import com.cinebook.exception.ResourceNotFoundException;
import com.cinebook.mapper.CinebookMapper;
import com.cinebook.repository.GenreRepository;
import com.cinebook.repository.MovieRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MovieServiceTest {

    @Mock
    private MovieRepository movieRepository;
    @Mock
    private GenreRepository genreRepository;

    private MovieService movieService;

    @BeforeEach
    void setUp() {
        movieService = new MovieService(movieRepository, genreRepository, new CinebookMapper());
    }

    @Test
    void createMovie_resolvesGenresAndSaves() {
        MovieRequest req = new MovieRequest();
        req.setTitle("Solaris Dawn");
        req.setDescription("Sci-fi thriller");
        req.setDirector("Rao");
        req.setCastMembers("Actor A, Actor B");
        req.setLanguage("English");
        req.setDurationMinutes(140);
        req.setReleaseDate(LocalDate.now());
        req.setRating(new BigDecimal("8.8"));
        req.setPosterUrl("https://example.com/p.jpg");
        req.setBackdropUrl("https://example.com/b.jpg");
        req.setStatus(MovieStatus.NOW_SHOWING);
        req.setFeatured(true);
        req.setGenres(Set.of("Sci-Fi"));

        Genre sciFi = new Genre("Sci-Fi");
        sciFi.setId(2L);
        when(genreRepository.findByNameIgnoreCase("Sci-Fi")).thenReturn(Optional.of(sciFi));
        when(movieRepository.save(any(Movie.class))).thenAnswer(inv -> {
            Movie m = inv.getArgument(0);
            m.setId(1L);
            return m;
        });

        MovieResponse res = movieService.createMovie(req);

        assertEquals(1L, res.getId());
        assertEquals("Solaris Dawn", res.getTitle());
        assertEquals(List.of("Sci-Fi"), res.getGenres());
    }

    @Test
    void getMovies_withRatingSort_queriesRepositoryWithDescRating() {
        when(movieRepository.findAll(org.mockito.ArgumentMatchers.<org.springframework.data.jpa.domain.Specification<Movie>>any(), any(Sort.class)))
                .thenReturn(List.of());

        List<MovieResponse> result = movieService.getMovies("Solaris", "Sci-Fi", "English", MovieStatus.NOW_SHOWING, "rating");

        assertNotNull(result);
        verify(movieRepository).findAll(
                org.mockito.ArgumentMatchers.<org.springframework.data.jpa.domain.Specification<Movie>>any(),
                eq(Sort.by(Sort.Direction.DESC, "rating"))
        );
    }

    @Test
    void getMovieById_missing_throwsNotFound() {
        when(movieRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> movieService.getMovieById(99L));
    }
}

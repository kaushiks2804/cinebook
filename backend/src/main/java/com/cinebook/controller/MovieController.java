package com.cinebook.controller;

import com.cinebook.dto.movie.GenreResponse;
import com.cinebook.dto.movie.MovieRequest;
import com.cinebook.dto.movie.MovieResponse;
import com.cinebook.entity.enums.MovieStatus;
import com.cinebook.service.MovieService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@Tag(name = "Movies & Genres", description = "Browse, search, filter, and manage movies")
public class MovieController {

    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping("/movies")
    @Operation(summary = "List movies with optional search, genre, language, status, and sort")
    public ResponseEntity<List<MovieResponse>> getMovies(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) MovieStatus status,
            @RequestParam(required = false, defaultValue = "featured") String sortBy
    ) {
        return ResponseEntity.ok(movieService.getMovies(search, genre, language, status, sortBy));
    }

    @GetMapping("/movies/featured")
    @Operation(summary = "List featured currently showing movies")
    public ResponseEntity<List<MovieResponse>> getFeaturedMovies() {
        return ResponseEntity.ok(movieService.getFeaturedMovies());
    }

    @GetMapping("/movies/languages")
    @Operation(summary = "List available movie languages")
    public ResponseEntity<List<String>> getLanguages() {
        return ResponseEntity.ok(movieService.getDistinctLanguages());
    }

    @GetMapping("/movies/{id}")
    @Operation(summary = "Get detailed movie information by ID")
    public ResponseEntity<MovieResponse> getMovieById(@PathVariable Long id) {
        return ResponseEntity.ok(movieService.getMovieById(id));
    }

    @PostMapping("/movies")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new movie (Admin)")
    public ResponseEntity<MovieResponse> createMovie(@Valid @RequestBody MovieRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(movieService.createMovie(request));
    }

    @PutMapping("/movies/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update an existing movie (Admin)")
    public ResponseEntity<MovieResponse> updateMovie(@PathVariable Long id, @Valid @RequestBody MovieRequest request) {
        return ResponseEntity.ok(movieService.updateMovie(id, request));
    }

    @DeleteMapping("/movies/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a movie (Admin)")
    public ResponseEntity<Void> deleteMovie(@PathVariable Long id) {
        movieService.deleteMovie(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/genres")
    @Operation(summary = "List all movie genres")
    public ResponseEntity<List<GenreResponse>> getGenres() {
        return ResponseEntity.ok(movieService.getAllGenres());
    }
}

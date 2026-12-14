package com.cinebook.service;

import com.cinebook.dto.movie.GenreResponse;
import com.cinebook.dto.movie.MovieRequest;
import com.cinebook.dto.movie.MovieResponse;
import com.cinebook.entity.Genre;
import com.cinebook.entity.Movie;
import com.cinebook.entity.enums.MovieStatus;
import com.cinebook.exception.ResourceNotFoundException;
import com.cinebook.mapper.CinebookMapper;
import com.cinebook.repository.GenreRepository;
import com.cinebook.repository.MovieRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class MovieService {

    private final MovieRepository movieRepository;
    private final GenreRepository genreRepository;
    private final CinebookMapper mapper;

    public MovieService(MovieRepository movieRepository, GenreRepository genreRepository, CinebookMapper mapper) {
        this.movieRepository = movieRepository;
        this.genreRepository = genreRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<MovieResponse> getMovies(String search, String genre, String language, MovieStatus status, String sortBy) {
        Sort sort = switch (sortBy == null ? "" : sortBy.toLowerCase()) {
            case "rating" -> Sort.by(Sort.Direction.DESC, "rating");
            case "release_date_asc" -> Sort.by(Sort.Direction.ASC, "releaseDate");
            case "release_date" -> Sort.by(Sort.Direction.DESC, "releaseDate");
            default -> Sort.by(Sort.Direction.DESC, "featured").and(Sort.by(Sort.Direction.DESC, "rating"));
        };

        Specification<Movie> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("title")), "%" + search.trim().toLowerCase() + "%"));
            }
            if (genre != null && !genre.isBlank()) {
                Subquery<Long> genreSubquery = query.subquery(Long.class);
                Root<Movie> subRoot = genreSubquery.from(Movie.class);
                Join<Movie, Genre> genreJoin = subRoot.join("genres");
                genreSubquery.select(subRoot.get("id"))
                        .where(cb.equal(cb.lower(genreJoin.get("name")), genre.trim().toLowerCase()));
                predicates.add(root.get("id").in(genreSubquery));
            }
            if (language != null && !language.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("language")), language.trim().toLowerCase()));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return movieRepository.findAll(spec, sort)
                .stream()
                .map(mapper::toMovieResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MovieResponse> getFeaturedMovies() {
        return movieRepository.findByStatusAndFeaturedTrueOrderByRatingDesc(MovieStatus.NOW_SHOWING)
                .stream()
                .map(mapper::toMovieResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MovieResponse getMovieById(Long id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with ID: " + id));
        return mapper.toMovieResponse(movie);
    }

    @Transactional(readOnly = true)
    public List<GenreResponse> getAllGenres() {
        return genreRepository.findAllByOrderByNameAsc().stream()
                .map(g -> new GenreResponse(g.getId(), g.getName()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> getDistinctLanguages() {
        return movieRepository.findDistinctLanguages();
    }

    @Transactional
    public MovieResponse createMovie(MovieRequest request) {
        Movie movie = new Movie();
        applyRequest(movie, request);
        return mapper.toMovieResponse(movieRepository.save(movie));
    }

    @Transactional
    public MovieResponse updateMovie(Long id, MovieRequest request) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with ID: " + id));
        applyRequest(movie, request);
        return mapper.toMovieResponse(movieRepository.save(movie));
    }

    @Transactional
    public void deleteMovie(Long id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with ID: " + id));
        movieRepository.delete(movie);
    }

    private void applyRequest(Movie movie, MovieRequest request) {
        movie.setTitle(request.getTitle().trim());
        movie.setDescription(request.getDescription().trim());
        movie.setDirector(request.getDirector().trim());
        movie.setCastMembers(request.getCastMembers().trim());
        movie.setLanguage(request.getLanguage().trim());
        movie.setDurationMinutes(request.getDurationMinutes());
        movie.setReleaseDate(request.getReleaseDate());
        movie.setRating(request.getRating());
        movie.setPosterUrl(request.getPosterUrl().trim());
        movie.setBackdropUrl(request.getBackdropUrl().trim());
        movie.setTrailerUrl(request.getTrailerUrl() != null ? request.getTrailerUrl().trim() : null);
        movie.setStatus(request.getStatus());
        movie.setFeatured(request.isFeatured());

        Set<Genre> resolvedGenres = new HashSet<>();
        for (String genreName : request.getGenres()) {
            String trimmed = genreName.trim();
            Genre genre = genreRepository.findByNameIgnoreCase(trimmed)
                    .orElseGet(() -> genreRepository.save(new Genre(trimmed)));
            resolvedGenres.add(genre);
        }
        movie.setGenres(resolvedGenres);
    }
}

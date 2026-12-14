package com.cinebook.dto.movie;

import com.cinebook.entity.enums.MovieStatus;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

public class MovieRequest {

    @NotBlank(message = "Title is required.")
    @Size(max = 200)
    private String title;

    @NotBlank(message = "Description is required.")
    private String description;

    @NotBlank(message = "Director is required.")
    @Size(max = 120)
    private String director;

    @NotBlank(message = "Cast members are required.")
    @Size(max = 500)
    private String castMembers;

    @NotBlank(message = "Language is required.")
    @Size(max = 60)
    private String language;

    @NotNull(message = "Duration is required.")
    @Min(value = 20, message = "Duration must be at least 20 minutes.")
    @Max(value = 500, message = "Duration cannot exceed 500 minutes.")
    private Integer durationMinutes;

    @NotNull(message = "Release date is required.")
    private LocalDate releaseDate;

    @NotNull(message = "Rating is required.")
    @DecimalMin(value = "0.0")
    @DecimalMax(value = "10.0")
    private BigDecimal rating;

    @NotBlank(message = "Poster URL is required.")
    @Size(max = 500)
    private String posterUrl;

    @NotBlank(message = "Backdrop URL is required.")
    @Size(max = 500)
    private String backdropUrl;

    @Size(max = 500)
    private String trailerUrl;

    @NotNull(message = "Movie status is required.")
    private MovieStatus status;

    private boolean featured;

    @NotEmpty(message = "At least one genre is required.")
    private Set<String> genres;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDirector() {
        return director;
    }

    public void setDirector(String director) {
        this.director = director;
    }

    public String getCastMembers() {
        return castMembers;
    }

    public void setCastMembers(String castMembers) {
        this.castMembers = castMembers;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public LocalDate getReleaseDate() {
        return releaseDate;
    }

    public void setReleaseDate(LocalDate releaseDate) {
        this.releaseDate = releaseDate;
    }

    public BigDecimal getRating() {
        return rating;
    }

    public void setRating(BigDecimal rating) {
        this.rating = rating;
    }

    public String getPosterUrl() {
        return posterUrl;
    }

    public void setPosterUrl(String posterUrl) {
        this.posterUrl = posterUrl;
    }

    public String getBackdropUrl() {
        return backdropUrl;
    }

    public void setBackdropUrl(String backdropUrl) {
        this.backdropUrl = backdropUrl;
    }

    public String getTrailerUrl() {
        return trailerUrl;
    }

    public void setTrailerUrl(String trailerUrl) {
        this.trailerUrl = trailerUrl;
    }

    public MovieStatus getStatus() {
        return status;
    }

    public void setStatus(MovieStatus status) {
        this.status = status;
    }

    public boolean isFeatured() {
        return featured;
    }

    public void setFeatured(boolean featured) {
        this.featured = featured;
    }

    public Set<String> getGenres() {
        return genres;
    }

    public void setGenres(Set<String> genres) {
        this.genres = genres;
    }
}

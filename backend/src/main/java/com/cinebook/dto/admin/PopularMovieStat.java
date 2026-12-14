package com.cinebook.dto.admin;

import java.math.BigDecimal;

public class PopularMovieStat {
    private Long movieId;
    private String title;
    private String posterUrl;
    private long bookingCount;
    private BigDecimal revenue;

    public PopularMovieStat() {
    }

    public PopularMovieStat(Long movieId, String title, String posterUrl, long bookingCount, BigDecimal revenue) {
        this.movieId = movieId;
        this.title = title;
        this.posterUrl = posterUrl;
        this.bookingCount = bookingCount;
        this.revenue = revenue;
    }

    public Long getMovieId() {
        return movieId;
    }

    public void setMovieId(Long movieId) {
        this.movieId = movieId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getPosterUrl() {
        return posterUrl;
    }

    public void setPosterUrl(String posterUrl) {
        this.posterUrl = posterUrl;
    }

    public long getBookingCount() {
        return bookingCount;
    }

    public void setBookingCount(long bookingCount) {
        this.bookingCount = bookingCount;
    }

    public BigDecimal getRevenue() {
        return revenue;
    }

    public void setRevenue(BigDecimal revenue) {
        this.revenue = revenue;
    }
}

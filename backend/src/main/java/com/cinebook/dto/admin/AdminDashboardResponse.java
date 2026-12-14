package com.cinebook.dto.admin;

import com.cinebook.dto.booking.BookingResponse;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class AdminDashboardResponse {
    private long totalUsers;
    private long totalMovies;
    private long totalTheatres;
    private long totalBookings;
    private long confirmedBookings;
    private long cancelledBookings;
    private BigDecimal totalRevenue;
    private List<BookingResponse> recentBookings;
    private List<PopularMovieStat> popularMovies;
    private Map<String, Long> bookingStatusBreakdown;

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getTotalMovies() {
        return totalMovies;
    }

    public void setTotalMovies(long totalMovies) {
        this.totalMovies = totalMovies;
    }

    public long getTotalTheatres() {
        return totalTheatres;
    }

    public void setTotalTheatres(long totalTheatres) {
        this.totalTheatres = totalTheatres;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public long getConfirmedBookings() {
        return confirmedBookings;
    }

    public void setConfirmedBookings(long confirmedBookings) {
        this.confirmedBookings = confirmedBookings;
    }

    public long getCancelledBookings() {
        return cancelledBookings;
    }

    public void setCancelledBookings(long cancelledBookings) {
        this.cancelledBookings = cancelledBookings;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public List<BookingResponse> getRecentBookings() {
        return recentBookings;
    }

    public void setRecentBookings(List<BookingResponse> recentBookings) {
        this.recentBookings = recentBookings;
    }

    public List<PopularMovieStat> getPopularMovies() {
        return popularMovies;
    }

    public void setPopularMovies(List<PopularMovieStat> popularMovies) {
        this.popularMovies = popularMovies;
    }

    public Map<String, Long> getBookingStatusBreakdown() {
        return bookingStatusBreakdown;
    }

    public void setBookingStatusBreakdown(Map<String, Long> bookingStatusBreakdown) {
        this.bookingStatusBreakdown = bookingStatusBreakdown;
    }
}

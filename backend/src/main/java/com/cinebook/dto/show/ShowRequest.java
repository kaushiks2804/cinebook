package com.cinebook.dto.show;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public class ShowRequest {

    @NotNull(message = "Movie ID is required.")
    private Long movieId;

    @NotNull(message = "Screen ID is required.")
    private Long screenId;

    @NotNull(message = "Show date is required.")
    private LocalDate showDate;

    @NotNull(message = "Start time is required.")
    private LocalTime startTime;

    @NotNull(message = "Silver seat price is required.")
    @DecimalMin(value = "1.00")
    private BigDecimal silverPrice;

    @NotNull(message = "Gold seat price is required.")
    @DecimalMin(value = "1.00")
    private BigDecimal goldPrice;

    @NotNull(message = "Platinum seat price is required.")
    @DecimalMin(value = "1.00")
    private BigDecimal platinumPrice;

    public Long getMovieId() {
        return movieId;
    }

    public void setMovieId(Long movieId) {
        this.movieId = movieId;
    }

    public Long getScreenId() {
        return screenId;
    }

    public void setScreenId(Long screenId) {
        this.screenId = screenId;
    }

    public LocalDate getShowDate() {
        return showDate;
    }

    public void setShowDate(LocalDate showDate) {
        this.showDate = showDate;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalTime startTime) {
        this.startTime = startTime;
    }

    public BigDecimal getSilverPrice() {
        return silverPrice;
    }

    public void setSilverPrice(BigDecimal silverPrice) {
        this.silverPrice = silverPrice;
    }

    public BigDecimal getGoldPrice() {
        return goldPrice;
    }

    public void setGoldPrice(BigDecimal goldPrice) {
        this.goldPrice = goldPrice;
    }

    public BigDecimal getPlatinumPrice() {
        return platinumPrice;
    }

    public void setPlatinumPrice(BigDecimal platinumPrice) {
        this.platinumPrice = platinumPrice;
    }
}

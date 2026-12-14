package com.cinebook.dto.booking;

import com.cinebook.entity.enums.BookingSeatStatus;
import com.cinebook.entity.enums.SeatCategory;

import java.math.BigDecimal;

public class BookingSeatResponse {
    private Long seatId;
    private String seatCode;
    private String rowLabel;
    private Integer seatNumber;
    private SeatCategory category;
    private BigDecimal price;
    private BookingSeatStatus seatStatus;

    public Long getSeatId() {
        return seatId;
    }

    public void setSeatId(Long seatId) {
        this.seatId = seatId;
    }

    public String getSeatCode() {
        return seatCode;
    }

    public void setSeatCode(String seatCode) {
        this.seatCode = seatCode;
    }

    public String getRowLabel() {
        return rowLabel;
    }

    public void setRowLabel(String rowLabel) {
        this.rowLabel = rowLabel;
    }

    public Integer getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(Integer seatNumber) {
        this.seatNumber = seatNumber;
    }

    public SeatCategory getCategory() {
        return category;
    }

    public void setCategory(SeatCategory category) {
        this.category = category;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public BookingSeatStatus getSeatStatus() {
        return seatStatus;
    }

    public void setSeatStatus(BookingSeatStatus seatStatus) {
        this.seatStatus = seatStatus;
    }
}

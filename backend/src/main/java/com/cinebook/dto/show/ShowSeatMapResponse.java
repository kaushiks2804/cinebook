package com.cinebook.dto.show;

import java.math.BigDecimal;
import java.util.List;

public class ShowSeatMapResponse {
    private ShowResponse show;
    private int maxSeatsPerTransaction;
    private BigDecimal convenienceFeePerTicket;
    private List<ShowSeatItemResponse> seats;

    public ShowResponse getShow() {
        return show;
    }

    public void setShow(ShowResponse show) {
        this.show = show;
    }

    public int getMaxSeatsPerTransaction() {
        return maxSeatsPerTransaction;
    }

    public void setMaxSeatsPerTransaction(int maxSeatsPerTransaction) {
        this.maxSeatsPerTransaction = maxSeatsPerTransaction;
    }

    public BigDecimal getConvenienceFeePerTicket() {
        return convenienceFeePerTicket;
    }

    public void setConvenienceFeePerTicket(BigDecimal convenienceFeePerTicket) {
        this.convenienceFeePerTicket = convenienceFeePerTicket;
    }

    public List<ShowSeatItemResponse> getSeats() {
        return seats;
    }

    public void setSeats(List<ShowSeatItemResponse> seats) {
        this.seats = seats;
    }
}

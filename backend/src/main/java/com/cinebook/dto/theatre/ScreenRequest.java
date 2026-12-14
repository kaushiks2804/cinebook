package com.cinebook.dto.theatre;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ScreenRequest {

    @NotBlank(message = "Screen name is required.")
    @Size(max = 80)
    private String name;

    @NotBlank(message = "Screen type is required.")
    @Size(max = 60)
    private String screenType = "STANDARD";

    @Min(value = 1, message = "Rows must be at least 1.")
    @Max(value = 16, message = "Rows cannot exceed 16.")
    private int rows = 8;

    @Min(value = 4, message = "Seats per row must be at least 4.")
    @Max(value = 20, message = "Seats per row cannot exceed 20.")
    private int seatsPerRow = 12;

    @Min(0)
    private int silverRows = 3;

    @Min(0)
    private int goldRows = 3;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getScreenType() {
        return screenType;
    }

    public void setScreenType(String screenType) {
        this.screenType = screenType;
    }

    public int getRows() {
        return rows;
    }

    public void setRows(int rows) {
        this.rows = rows;
    }

    public int getSeatsPerRow() {
        return seatsPerRow;
    }

    public void setSeatsPerRow(int seatsPerRow) {
        this.seatsPerRow = seatsPerRow;
    }

    public int getSilverRows() {
        return silverRows;
    }

    public void setSilverRows(int silverRows) {
        this.silverRows = silverRows;
    }

    public int getGoldRows() {
        return goldRows;
    }

    public void setGoldRows(int goldRows) {
        this.goldRows = goldRows;
    }
}

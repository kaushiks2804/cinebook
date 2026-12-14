package com.cinebook.dto.theatre;

import java.util.List;

public class TheatreResponse {
    private Long id;
    private String name;
    private String city;
    private String address;
    private String phone;
    private boolean active;
    private int screenCount;
    private List<ScreenResponse> screens;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public int getScreenCount() {
        return screenCount;
    }

    public void setScreenCount(int screenCount) {
        this.screenCount = screenCount;
    }

    public List<ScreenResponse> getScreens() {
        return screens;
    }

    public void setScreens(List<ScreenResponse> screens) {
        this.screens = screens;
    }
}

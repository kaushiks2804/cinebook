package com.cinebook.controller;

import com.cinebook.dto.auth.RegisterRequest;
import com.cinebook.dto.booking.CreateBookingRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityAndValidationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void privateBookingsEndpoint_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/api/bookings/my-bookings"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "alex@cinebook.com", roles = {"USER"})
    void adminDashboard_asRegularUser_returns403() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@cinebook.com", roles = {"ADMIN"})
    void adminDashboard_asAdmin_returns200() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").exists())
                .andExpect(jsonPath("$.totalRevenue").exists());
    }

    @Test
    void register_invalidPayload_returns400WithValidationErrors() throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("");
        req.setEmail("not-an-email");
        req.setPhone("12");
        req.setPassword("123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.email").exists())
                .andExpect(jsonPath("$.validationErrors.password").exists());
    }

    @Test
    @WithMockUser(username = "alex@cinebook.com", roles = {"USER"})
    void createBooking_moreThanEightSeats_returns400() throws Exception {
        CreateBookingRequest req = new CreateBookingRequest();
        req.setShowId(1L);
        req.setSeatIds(List.of(1L, 2L, 3L, 4L, 5L, 6L, 7L, 8L, 9L));

        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.seatIds").exists());
    }
}

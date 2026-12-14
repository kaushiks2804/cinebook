package com.cinebook.controller;

import com.cinebook.dto.admin.AdminDashboardResponse;
import com.cinebook.dto.admin.UpdateUserStatusRequest;
import com.cinebook.dto.auth.UserProfileResponse;
import com.cinebook.dto.booking.BookingResponse;
import com.cinebook.dto.booking.CancelBookingRequest;
import com.cinebook.dto.show.ShowResponse;
import com.cinebook.dto.theatre.TheatreResponse;
import com.cinebook.entity.enums.BookingStatus;
import com.cinebook.security.UserPrincipal;
import com.cinebook.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Operations", description = "Analytics, user management, bookings, shows, and media uploads")
public class AdminController {

    private final AdminService adminService;
    private final BookingService bookingService;
    private final ShowService showService;
    private final TheatreService theatreService;
    private final FileStorageService fileStorageService;

    public AdminController(
            AdminService adminService,
            BookingService bookingService,
            ShowService showService,
            TheatreService theatreService,
            FileStorageService fileStorageService
    ) {
        this.adminService = adminService;
        this.bookingService = bookingService;
        this.showService = showService;
        this.theatreService = theatreService;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get admin dashboard KPIs, revenue, popular movies, and recent bookings")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboard());
    }

    @GetMapping("/bookings")
    @Operation(summary = "Search and filter all platform bookings")
    public ResponseEntity<List<BookingResponse>> getAllBookings(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) BookingStatus status
    ) {
        return ResponseEntity.ok(adminService.getAllBookings(search, status));
    }

    @PostMapping("/bookings/{id}/cancel")
    @Operation(summary = "Admin cancellation of a booking")
    public ResponseEntity<BookingResponse> adminCancelBooking(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody CancelBookingRequest request
    ) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, principal.getId(), true, request.getReason()));
    }

    @GetMapping("/users")
    @Operation(summary = "List all registered users")
    public ResponseEntity<List<UserProfileResponse>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PatchMapping("/users/{id}/status")
    @Operation(summary = "Enable or disable a user account")
    public ResponseEntity<UserProfileResponse> updateUserStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestBody UpdateUserStatusRequest request
    ) {
        return ResponseEntity.ok(adminService.updateUserStatus(id, principal.getId(), request.isEnabled()));
    }

    @GetMapping("/shows")
    @Operation(summary = "List all shows across dates and statuses")
    public ResponseEntity<List<ShowResponse>> getAllShows() {
        return ResponseEntity.ok(showService.getAllShowsForAdmin());
    }

    @GetMapping("/theatres")
    @Operation(summary = "List all theatres including inactive ones")
    public ResponseEntity<List<TheatreResponse>> getAllTheatres() {
        return ResponseEntity.ok(theatreService.getTheatres(null, true));
    }

    @PostMapping("/uploads")
    @Operation(summary = "Upload movie poster or backdrop image")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        String url = fileStorageService.storeImage(file);
        return ResponseEntity.ok(Map.of("url", url));
    }
}

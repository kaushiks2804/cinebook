package com.cinebook.controller;

import com.cinebook.dto.booking.BookingResponse;
import com.cinebook.dto.booking.CancelBookingRequest;
import com.cinebook.dto.booking.CreateBookingRequest;
import com.cinebook.security.UserPrincipal;
import com.cinebook.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@Tag(name = "Bookings", description = "Seat reservation holds, booking history, digital tickets, and cancellation")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @Operation(summary = "Reserve seats temporarily in PENDING_PAYMENT state")
    public ResponseEntity<BookingResponse> createBooking(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateBookingRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.createBooking(principal.getId(), request));
    }

    @GetMapping("/my-bookings")
    @Operation(summary = "List authenticated user's booking history")
    public ResponseEntity<List<BookingResponse>> getMyBookings(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.getMyBookings(principal.getId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get booking details and digital QR ticket")
    public ResponseEntity<BookingResponse> getBookingById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        boolean isAdmin = hasAdminRole(principal);
        return ResponseEntity.ok(bookingService.getBookingById(id, principal.getId(), isAdmin));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel an eligible booking and process refund calculation")
    public ResponseEntity<BookingResponse> cancelBooking(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody CancelBookingRequest request
    ) {
        boolean isAdmin = hasAdminRole(principal);
        return ResponseEntity.ok(bookingService.cancelBooking(id, principal.getId(), isAdmin, request.getReason()));
    }

    private boolean hasAdminRole(UserPrincipal principal) {
        return principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}

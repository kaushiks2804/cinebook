package com.cinebook.controller;

import com.cinebook.dto.payment.PaymentRequest;
import com.cinebook.dto.payment.PaymentResponse;
import com.cinebook.security.UserPrincipal;
import com.cinebook.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@Tag(name = "Payments", description = "Simulated payment gateway processing and transaction retrieval")
public class PaymentController {

    private final BookingService bookingService;

    public PaymentController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @Operation(summary = "Process simulated payment for a pending booking")
    public ResponseEntity<PaymentResponse> processPayment(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PaymentRequest request
    ) {
        return ResponseEntity.ok(bookingService.processPayment(principal.getId(), request));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get payment details by payment ID")
    public ResponseEntity<PaymentResponse> getPaymentById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(bookingService.getPaymentById(id, principal.getId(), isAdmin));
    }
}

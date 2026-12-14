package com.cinebook.service.payment;

import com.cinebook.entity.enums.PaymentMethod;

import java.math.BigDecimal;

public interface PaymentGateway {
    PaymentGatewayResult processPayment(
            String bookingReference,
            BigDecimal amount,
            PaymentMethod method,
            String paymentIdentifier,
            boolean simulateFailure
    );
}

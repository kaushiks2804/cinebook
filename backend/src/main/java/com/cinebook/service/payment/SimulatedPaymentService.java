package com.cinebook.service.payment;

import com.cinebook.entity.enums.PaymentMethod;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class SimulatedPaymentService implements PaymentGateway {

    @Override
    public PaymentGatewayResult processPayment(
            String bookingReference,
            BigDecimal amount,
            PaymentMethod method,
            String paymentIdentifier,
            boolean simulateFailure
    ) {
        String txnRef = "SIM-TXN-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
        String masked = maskIdentifier(method, paymentIdentifier);

        if (simulateFailure) {
            return new PaymentGatewayResult(
                    false,
                    txnRef,
                    masked,
                    "Simulated gateway declined the transaction (test failure mode)."
            );
        }

        return new PaymentGatewayResult(
                true,
                txnRef,
                masked,
                "Simulated " + method.name() + " payment authorized for " + bookingReference
        );
    }

    private String maskIdentifier(PaymentMethod method, String identifier) {
        String clean = identifier == null ? "" : identifier.trim();
        if (clean.isEmpty()) {
            return method.name();
        }
        return switch (method) {
            case CARD -> {
                String digits = clean.replaceAll("\\D", "");
                String last4 = digits.length() >= 4 ? digits.substring(digits.length() - 4) : clean;
                yield "Card •••• " + last4;
            }
            case UPI -> {
                int at = clean.indexOf('@');
                if (at > 2) {
                    yield clean.substring(0, 2) + "***" + clean.substring(at);
                }
                yield "UPI (" + clean + ")";
            }
            case NET_BANKING -> "NetBanking • " + clean;
        };
    }
}

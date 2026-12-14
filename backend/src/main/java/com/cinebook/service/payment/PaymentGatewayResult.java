package com.cinebook.service.payment;

public class PaymentGatewayResult {
    private final boolean success;
    private final String transactionReference;
    private final String maskedAccount;
    private final String gatewayMessage;

    public PaymentGatewayResult(boolean success, String transactionReference, String maskedAccount, String gatewayMessage) {
        this.success = success;
        this.transactionReference = transactionReference;
        this.maskedAccount = maskedAccount;
        this.gatewayMessage = gatewayMessage;
    }

    public boolean isSuccess() {
        return success;
    }

    public String getTransactionReference() {
        return transactionReference;
    }

    public String getMaskedAccount() {
        return maskedAccount;
    }

    public String getGatewayMessage() {
        return gatewayMessage;
    }
}

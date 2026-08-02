package com.deliverylens.impact_analysis_service.exception;

public class InvalidChangeRequestStatusException extends RuntimeException {
    public InvalidChangeRequestStatusException(String message) {
        super(message);
    }
}

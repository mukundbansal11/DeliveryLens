package com.deliverylens.impact_analysis_service.exception;

public class ChangeRequestNotFoundException extends RuntimeException {
    public ChangeRequestNotFoundException(String message) {
        super(message);
    }
}

package com.deliverylens.project_task_service.exception;

public class DuplicateTaskDependencyException extends RuntimeException {
    public DuplicateTaskDependencyException(String message) {
        super(message);
    }
}

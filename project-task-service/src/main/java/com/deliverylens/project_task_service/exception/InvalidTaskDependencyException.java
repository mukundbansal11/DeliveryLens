package com.deliverylens.project_task_service.exception;

public class InvalidTaskDependencyException
        extends RuntimeException {

    public InvalidTaskDependencyException(String message)
            {super(message);}
}
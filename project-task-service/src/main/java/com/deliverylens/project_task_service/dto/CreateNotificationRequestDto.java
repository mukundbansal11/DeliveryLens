package com.deliverylens.project_task_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateNotificationRequestDto {

    private Long userId;

    private String message;
}
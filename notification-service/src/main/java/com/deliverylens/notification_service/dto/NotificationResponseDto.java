package com.deliverylens.notification_service.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class NotificationResponseDto {

    private Long id;

    private Long userId;

    private String message;

    private Boolean isRead;

    private LocalDateTime createdAt;
}
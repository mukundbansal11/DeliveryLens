package com.deliverylens.notification_service.service;

import com.deliverylens.notification_service.dto.CreateNotificationRequestDto;
import com.deliverylens.notification_service.dto.NotificationResponseDto;

import java.util.List;

public interface NotificationService {

    NotificationResponseDto createNotification(
            CreateNotificationRequestDto requestDto
    );

    List<NotificationResponseDto> getNotificationsByUserId(
            Long userId
    );

    NotificationResponseDto markNotificationAsRead(
            Long notificationId
    );

    long getUnreadNotificationCount(
            Long userId
    );
}
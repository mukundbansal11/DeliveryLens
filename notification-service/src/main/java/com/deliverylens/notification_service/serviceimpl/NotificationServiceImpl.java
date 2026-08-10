package com.deliverylens.notification_service.serviceimpl;

import com.deliverylens.notification_service.dto.CreateNotificationRequestDto;
import com.deliverylens.notification_service.dto.NotificationResponseDto;
import com.deliverylens.notification_service.entity.Notification;
import com.deliverylens.notification_service.repository.NotificationRepository;
import com.deliverylens.notification_service.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl
        implements NotificationService {

    private final NotificationRepository notificationRepository;

    @Override
    public NotificationResponseDto createNotification(
            CreateNotificationRequestDto requestDto
    ) {

        Notification notification =
                Notification.builder()
                        .userId(requestDto.getUserId())
                        .message(requestDto.getMessage())
                        .isRead(false)
                        .createdAt(LocalDateTime.now())
                        .build();

        Notification savedNotification =
                notificationRepository.save(notification);

        return mapToResponse(savedNotification);
    }

    @Override
    public List<NotificationResponseDto>
    getNotificationsByUserId(
            Long userId
    ) {
        verifyUserOwnership(userId, "view notifications for another user");

        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public NotificationResponseDto markNotificationAsRead(
            Long notificationId
    ) {

        Notification notification =
                notificationRepository
                        .findById(notificationId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Notification not found"
                                )
                        );

        verifyUserOwnership(notification.getUserId(), "mark another user's notification as read");

        notification.setIsRead(true);

        Notification updatedNotification =
                notificationRepository.save(notification);

        return mapToResponse(updatedNotification);
    }

    @Override
    public long getUnreadNotificationCount(
            Long userId
    ) {
        verifyUserOwnership(userId, "access unread notification count for another user");

        return notificationRepository
                .countByUserIdAndIsReadFalse(userId);
    }

    private void verifyUserOwnership(Long targetUserId, String actionDescription) {
        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof com.deliverylens.notification_service.security.UserPrincipal principal) {
            if (principal.getUserId() != null && !principal.getUserId().equals(targetUserId)) {
                throw new org.springframework.security.access.AccessDeniedException(
                        "You are not authorized to " + actionDescription + "."
                );
            }
        }
    }

    private NotificationResponseDto mapToResponse(
            Notification notification
    ) {

        return NotificationResponseDto.builder()
                .id(notification.getId())
                .userId(notification.getUserId())
                .message(notification.getMessage())
                .isRead(notification.getIsRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
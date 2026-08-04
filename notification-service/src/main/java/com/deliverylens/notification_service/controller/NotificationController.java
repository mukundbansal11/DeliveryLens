package com.deliverylens.notification_service.controller;

import com.deliverylens.notification_service.dto.CreateNotificationRequestDto;
import com.deliverylens.notification_service.dto.NotificationResponseDto;
import com.deliverylens.notification_service.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping
    public ResponseEntity<NotificationResponseDto>
    createNotification(
            @Valid
            @RequestBody
            CreateNotificationRequestDto requestDto
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        notificationService
                                .createNotification(requestDto)
                );
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<NotificationResponseDto>>
    getNotificationsByUserId(
            @PathVariable Long userId
    ) {

        return ResponseEntity.ok(
                notificationService
                        .getNotificationsByUserId(userId)
        );
    }

    @PutMapping("/{notificationId}/read")
    public ResponseEntity<NotificationResponseDto>
    markNotificationAsRead(
            @PathVariable Long notificationId
    ) {

        return ResponseEntity.ok(
                notificationService
                        .markNotificationAsRead(
                                notificationId
                        )
        );
    }

    @GetMapping("/user/{userId}/unread-count")
    public ResponseEntity<Long>
    getUnreadNotificationCount(
            @PathVariable Long userId
    ) {

        return ResponseEntity.ok(
                notificationService
                        .getUnreadNotificationCount(userId)
        );
    }
}
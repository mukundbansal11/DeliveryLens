package com.deliverylens.project_task_service.client;

import com.deliverylens.project_task_service.dto.CreateNotificationRequestDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(
        name = "notification-service"
)
public interface NotificationClient {

    @PostMapping("/api/notifications")
    void createNotification(
            @RequestBody
            CreateNotificationRequestDto requestDto
    );
}
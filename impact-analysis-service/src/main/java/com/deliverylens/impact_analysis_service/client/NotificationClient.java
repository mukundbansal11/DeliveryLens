package com.deliverylens.impact_analysis_service.client;

import com.deliverylens.impact_analysis_service.dto.client.CreateNotificationRequestDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(
        name = "notification-service",
        url = "http://localhost:8085"
)
public interface NotificationClient {

    @PostMapping("/api/notifications")
    void createNotification(
            @RequestBody
            CreateNotificationRequestDto requestDto
    );
}
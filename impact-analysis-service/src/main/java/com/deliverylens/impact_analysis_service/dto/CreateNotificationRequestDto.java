package com.deliverylens.impact_analysis_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateNotificationRequestDto {

    private Long userId;

    private String message;
}
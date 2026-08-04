package com.deliverylens.health_risk_service.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TaskResponseDto {

    private Long id;

    private Long projectId;

    private Integer progress;
}
package com.deliverylens.health_risk_service.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryDeductionDto {

    private int taskScheduleDeduction;
    private int blockerDeduction;
    private int criticalPathDeduction;
    private int delayImpactDeduction;
    private int totalDeduction;
}

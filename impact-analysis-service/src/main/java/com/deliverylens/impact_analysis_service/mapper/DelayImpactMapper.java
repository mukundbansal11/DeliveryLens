package com.deliverylens.impact_analysis_service.mapper;

import com.deliverylens.impact_analysis_service.dto.DelayImpactResponseDto;
import com.deliverylens.impact_analysis_service.entity.DelayImpact;
import org.springframework.stereotype.Component;

@Component
public class DelayImpactMapper {

    public DelayImpactResponseDto toResponseDto(
            DelayImpact delayImpact
    ) {
        DelayImpactResponseDto responseDto =
                new DelayImpactResponseDto();

        responseDto.setId(delayImpact.getId());
        responseDto.setProjectId(delayImpact.getProjectId());
        responseDto.setDelayedTaskId(
                delayImpact.getDelayedTaskId()
        );
        responseDto.setDelayDays(
                delayImpact.getDelayDays()
        );
        responseDto.setEstimatedScheduleImpactDays(
                delayImpact.getEstimatedScheduleImpactDays()
        );
        responseDto.setCriticalPathAffected(
                delayImpact.getCriticalPathAffected()
        );
        responseDto.setHighImpact(
                delayImpact.getHighImpact()
        );
        responseDto.setImpactSummary(
                delayImpact.getImpactSummary()
        );
        responseDto.setAnalyzedByUserId(
                delayImpact.getAnalyzedByUserId()
        );
        responseDto.setAnalyzedAt(
                delayImpact.getAnalyzedAt()
        );

        return responseDto;
    }
}
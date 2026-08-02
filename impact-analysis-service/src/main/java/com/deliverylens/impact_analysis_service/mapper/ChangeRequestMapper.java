package com.deliverylens.impact_analysis_service.mapper;

import com.deliverylens.impact_analysis_service.dto.ChangeRequestResponseDto;
import com.deliverylens.impact_analysis_service.dto.CreateChangeRequestDto;
import com.deliverylens.impact_analysis_service.entity.ChangeRequest;
import com.deliverylens.impact_analysis_service.entity.ChangeRequestStatus;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class ChangeRequestMapper {

    public ChangeRequest toEntity(
            CreateChangeRequestDto requestDto
    ) {

        ChangeRequest changeRequest =
                new ChangeRequest();

        changeRequest.setProjectId(
                requestDto.getProjectId()
        );

        changeRequest.setTitle(
                requestDto.getTitle()
        );

        changeRequest.setDescription(
                requestDto.getDescription()
        );

        changeRequest.setSubmittedByUserId(
                requestDto.getSubmittedByUserId()
        );

        changeRequest.setStatus(
                ChangeRequestStatus.SUBMITTED
        );

        changeRequest.setHighImpact(
                false
        );

        changeRequest.setCreatedAt(
                LocalDateTime.now()
        );

        changeRequest.setUpdatedAt(
                LocalDateTime.now()
        );

        return changeRequest;
    }

    public ChangeRequestResponseDto toResponseDto(
            ChangeRequest changeRequest
    ) {

        ChangeRequestResponseDto responseDto =
                new ChangeRequestResponseDto();

        responseDto.setId(
                changeRequest.getId()
        );

        responseDto.setProjectId(
                changeRequest.getProjectId()
        );

        responseDto.setTitle(
                changeRequest.getTitle()
        );

        responseDto.setDescription(
                changeRequest.getDescription()
        );

        responseDto.setStatus(
                changeRequest.getStatus()
        );

        responseDto.setEstimatedEffortHours(
                changeRequest.getEstimatedEffortHours()
        );

        responseDto.setEstimatedScheduleImpactDays(
                changeRequest
                        .getEstimatedScheduleImpactDays()
        );

        responseDto.setCriticalPathAffected(
                changeRequest
                        .getCriticalPathAffected()
        );

        responseDto.setHighImpact(
                changeRequest.getHighImpact()
        );

        responseDto.setSubmittedByUserId(
                changeRequest.getSubmittedByUserId()
        );

        responseDto.setAssessedByUserId(
                changeRequest.getAssessedByUserId()
        );

        responseDto.setDecidedByUserId(
                changeRequest.getDecidedByUserId()
        );

        responseDto.setDecisionDate(
                changeRequest.getDecisionDate()
        );

        responseDto.setAssessmentSummary(
                changeRequest.getAssessmentSummary()
        );

        responseDto.setDecisionComment(
                changeRequest.getDecisionComment()
        );

        responseDto.setCreatedAt(
                changeRequest.getCreatedAt()
        );

        responseDto.setUpdatedAt(
                changeRequest.getUpdatedAt()
        );

        return responseDto;
    }
}
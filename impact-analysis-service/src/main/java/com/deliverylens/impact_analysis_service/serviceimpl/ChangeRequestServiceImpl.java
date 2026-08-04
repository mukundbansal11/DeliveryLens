package com.deliverylens.impact_analysis_service.serviceimpl;

import com.deliverylens.impact_analysis_service.client.NotificationClient;
import com.deliverylens.impact_analysis_service.client.ProjectTaskClient;
import com.deliverylens.impact_analysis_service.dto.AssessChangeRequestDto;
import com.deliverylens.impact_analysis_service.dto.ChangeRequestDecisionDto;
import com.deliverylens.impact_analysis_service.dto.ChangeRequestResponseDto;
import com.deliverylens.impact_analysis_service.dto.CreateChangeRequestDto;
import com.deliverylens.impact_analysis_service.dto.client.CreateNotificationRequestDto;
import com.deliverylens.impact_analysis_service.dto.client.ProjectResponseDto;
import com.deliverylens.impact_analysis_service.entity.ChangeRequest;
import com.deliverylens.impact_analysis_service.entity.ChangeRequestStatus;
import com.deliverylens.impact_analysis_service.exception.ChangeRequestNotFoundException;
import com.deliverylens.impact_analysis_service.exception.InvalidChangeRequestStatusException;
import com.deliverylens.impact_analysis_service.mapper.ChangeRequestMapper;
import com.deliverylens.impact_analysis_service.repository.ChangeRequestRepository;
import com.deliverylens.impact_analysis_service.service.ChangeRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChangeRequestServiceImpl
        implements ChangeRequestService {

    private final ChangeRequestRepository
            changeRequestRepository;

    private final ChangeRequestMapper
            changeRequestMapper;

    private final ProjectTaskClient
            projectTaskClient;

    private final NotificationClient
            notificationClient;

    @Override
    public ChangeRequestResponseDto
    createChangeRequest(
            CreateChangeRequestDto requestDto
    ) {

        ChangeRequest changeRequest =
                changeRequestMapper
                        .toEntity(requestDto);

        ChangeRequest savedChangeRequest =
                changeRequestRepository
                        .save(changeRequest);

        return changeRequestMapper
                .toResponseDto(
                        savedChangeRequest
                );
    }

    @Override
    public ChangeRequestResponseDto
    getChangeRequestById(
            Long changeRequestId
    ) {

        ChangeRequest changeRequest =
                getChangeRequest(
                        changeRequestId
                );

        return changeRequestMapper
                .toResponseDto(
                        changeRequest
                );
    }

    @Override
    public List<ChangeRequestResponseDto>
    getChangeRequestsByProjectId(
            Long projectId
    ) {

        return changeRequestRepository
                .findByProjectId(projectId)
                .stream()
                .map(
                        changeRequestMapper
                                ::toResponseDto
                )
                .toList();
    }

    @Override
    public ChangeRequestResponseDto
    assessChangeRequest(
            Long changeRequestId,
            AssessChangeRequestDto requestDto
    ) {

        ChangeRequest changeRequest =
                getChangeRequest(
                        changeRequestId
                );

        if (
                changeRequest.getStatus()
                        != ChangeRequestStatus.SUBMITTED
        ) {

            throw new
                    InvalidChangeRequestStatusException(
                    "Only a submitted change request "
                            + "can be assessed"
            );
        }

        changeRequest.setEstimatedEffortHours(
                requestDto
                        .getEstimatedEffortHours()
        );

        changeRequest.setEstimatedScheduleImpactDays(
                requestDto
                        .getEstimatedScheduleImpactDays()
        );

        changeRequest.setCriticalPathAffected(
                requestDto
                        .getCriticalPathAffected()
        );

        changeRequest.setAssessmentSummary(
                requestDto
                        .getAssessmentSummary()
        );

        changeRequest.setAssessedByUserId(
                requestDto
                        .getAssessedByUserId()
        );

        changeRequest.setStatus(
                ChangeRequestStatus.ASSESSED
        );

        changeRequest.setHighImpact(
                isHighImpact(
                        requestDto
                )
        );

        changeRequest.setUpdatedAt(
                LocalDateTime.now()
        );

        ChangeRequest updatedChangeRequest =
                changeRequestRepository
                        .save(changeRequest);

        ProjectResponseDto project =
                projectTaskClient
                        .getProjectById(
                                updatedChangeRequest
                                        .getProjectId()
                        );

        CreateNotificationRequestDto
                notificationRequestDto =
                new CreateNotificationRequestDto();

        notificationRequestDto.setUserId(
                project
                        .getProjectManagerId()
        );

        notificationRequestDto.setMessage(
                "Change request \""
                        + updatedChangeRequest
                        .getTitle()
                        + "\" has been assessed and is ready "
                        + "for your decision."
        );

        notificationClient
                .createNotification(
                        notificationRequestDto
                );

        return changeRequestMapper
                .toResponseDto(
                        updatedChangeRequest
                );
    }

    @Override
    public ChangeRequestResponseDto
    decideChangeRequest(
            Long changeRequestId,
            ChangeRequestDecisionDto requestDto
    ) {

        ChangeRequest changeRequest =
                getChangeRequest(
                        changeRequestId
                );

        if (
                changeRequest.getStatus()
                        != ChangeRequestStatus.ASSESSED
        ) {

            throw new
                    InvalidChangeRequestStatusException(
                    "Only an assessed change request "
                            + "can be approved or rejected"
            );
        }

        if (
                requestDto.getStatus()
                        != ChangeRequestStatus.APPROVED
                        &&
                        requestDto.getStatus()
                                != ChangeRequestStatus.REJECTED
        ) {

            throw new
                    InvalidChangeRequestStatusException(
                    "Change request decision must be "
                            + "APPROVED or REJECTED"
            );
        }

        changeRequest.setStatus(
                requestDto.getStatus()
        );

        changeRequest.setDecidedByUserId(
                requestDto
                        .getDecidedByUserId()
        );

        changeRequest.setDecisionComment(
                requestDto
                        .getDecisionComment()
        );

        changeRequest.setDecisionDate(
                LocalDateTime.now()
        );

        changeRequest.setUpdatedAt(
                LocalDateTime.now()
        );

        ChangeRequest updatedChangeRequest =
                changeRequestRepository
                        .save(changeRequest);

        return changeRequestMapper
                .toResponseDto(
                        updatedChangeRequest
                );
    }

    private ChangeRequest
    getChangeRequest(
            Long changeRequestId
    ) {

        return changeRequestRepository
                .findById(changeRequestId)
                .orElseThrow(
                        () ->
                                new ChangeRequestNotFoundException(
                                        "Change request not found "
                                                + "with ID: "
                                                + changeRequestId
                                )
                );
    }

    private boolean isHighImpact(
            AssessChangeRequestDto requestDto
    ) {

        return Boolean.TRUE.equals(
                requestDto
                        .getCriticalPathAffected()
        )
                ||
                requestDto
                        .getEstimatedScheduleImpactDays()
                        >= 5;
    }
}
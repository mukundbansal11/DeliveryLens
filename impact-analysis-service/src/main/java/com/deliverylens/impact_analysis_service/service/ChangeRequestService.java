package com.deliverylens.impact_analysis_service.service;

import com.deliverylens.impact_analysis_service.dto.AssessChangeRequestDto;
import com.deliverylens.impact_analysis_service.dto.ChangeRequestDecisionDto;
import com.deliverylens.impact_analysis_service.dto.ChangeRequestResponseDto;
import com.deliverylens.impact_analysis_service.dto.CreateChangeRequestDto;

import java.util.List;

public interface ChangeRequestService {

    ChangeRequestResponseDto createChangeRequest(
            CreateChangeRequestDto requestDto
    );

    ChangeRequestResponseDto getChangeRequestById(
            Long changeRequestId
    );

    List<ChangeRequestResponseDto>
    getChangeRequestsByProjectId(
            Long projectId
    );

    ChangeRequestResponseDto assessChangeRequest(
            Long changeRequestId,
            AssessChangeRequestDto requestDto
    );

    ChangeRequestResponseDto decideChangeRequest(
            Long changeRequestId,
            ChangeRequestDecisionDto requestDto
    );
}
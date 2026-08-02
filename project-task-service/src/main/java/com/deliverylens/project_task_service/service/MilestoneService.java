package com.deliverylens.project_task_service.service;

import com.deliverylens.project_task_service.dto.CreateMilestoneRequestDto;
import com.deliverylens.project_task_service.dto.MilestoneResponseDto;
import com.deliverylens.project_task_service.dto.UpdateMilestoneRequestDto;

import java.util.List;

public interface MilestoneService {

    MilestoneResponseDto createMilestone(
            Long projectId,
            CreateMilestoneRequestDto requestDto
    );

    List<MilestoneResponseDto> getMilestonesByProjectId(
            Long projectId
    );

    MilestoneResponseDto getMilestoneById(
            Long milestoneId
    );

    MilestoneResponseDto updateMilestone(
            Long milestoneId,
            UpdateMilestoneRequestDto requestDto
    );

    void deleteMilestone(
            Long milestoneId
    );
}
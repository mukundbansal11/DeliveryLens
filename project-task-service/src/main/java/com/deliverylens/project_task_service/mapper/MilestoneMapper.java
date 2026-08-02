package com.deliverylens.project_task_service.mapper;

import com.deliverylens.project_task_service.dto.CreateMilestoneRequestDto;
import com.deliverylens.project_task_service.dto.MilestoneResponseDto;
import com.deliverylens.project_task_service.entity.Milestone;
import org.springframework.stereotype.Component;

@Component
public class MilestoneMapper {

    public Milestone toEntity(
            CreateMilestoneRequestDto requestDto
    ) {
        Milestone milestone = new Milestone();

        milestone.setMilestoneName(
                requestDto.getMilestoneName()
        );

        milestone.setDescription(
                requestDto.getDescription()
        );

        milestone.setTargetDate(
                requestDto.getTargetDate()
        );

        milestone.setStatus(
                requestDto.getStatus()
        );

        return milestone;
    }

    public MilestoneResponseDto toResponseDto(
            Milestone milestone
    ) {
        return MilestoneResponseDto.builder()
                .id(milestone.getId())
                .milestoneName(
                        milestone.getMilestoneName()
                )
                .description(
                        milestone.getDescription()
                )
                .targetDate(
                        milestone.getTargetDate()
                )
                .status(
                        milestone.getStatus()
                )
                .projectId(
                        milestone.getProject().getId()
                )
                .createdAt(
                        milestone.getCreatedAt()
                )
                .updatedAt(
                        milestone.getUpdatedAt()
                )
                .build();
    }
}
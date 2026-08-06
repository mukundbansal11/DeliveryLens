package com.deliverylens.project_task_service.mapper;

import com.deliverylens.project_task_service.dto.ProjectRequestDto;
import com.deliverylens.project_task_service.dto.ProjectResponseDto;
import com.deliverylens.project_task_service.entity.Project;

public class ProjectMapper {

    public static Project toEntity(
            ProjectRequestDto requestDto
    ) {

        return Project.builder()
                .projectName(
                        requestDto.getProjectName()
                )
                .description(
                        requestDto.getDescription()
                )
                .projectManagerId(
                        requestDto.getProjectManagerId()
                )
                .teamLeadId(
                        requestDto.getTeamLeadId()
                )
                .status(
                        requestDto.getStatus()
                )
                .priority(
                        requestDto.getPriority()
                )
                .startDate(
                        requestDto.getStartDate()
                )
                .plannedEndDate(
                        requestDto.getPlannedEndDate()
                )
                .build();
    }

    public static ProjectResponseDto toResponseDto(
            Project project
    ) {

        return ProjectResponseDto.builder()
                .id(
                        project.getId()
                )
                .projectName(
                        project.getProjectName()
                )
                .description(
                        project.getDescription()
                )
                .projectManagerId(
                        project.getProjectManagerId()
                )
                .teamLeadId(
                        project.getTeamLeadId()
                )
                .status(
                        project.getStatus()
                )
                .priority(
                        project.getPriority()
                )
                .startDate(
                        project.getStartDate()
                )
                .plannedEndDate(
                        project.getPlannedEndDate()
                )
                .actualEndDate(
                        project.getActualEndDate()
                )
                .createdAt(
                        project.getCreatedAt()
                )
                .updatedAt(
                        project.getUpdatedAt()
                )
                .build();
    }
}
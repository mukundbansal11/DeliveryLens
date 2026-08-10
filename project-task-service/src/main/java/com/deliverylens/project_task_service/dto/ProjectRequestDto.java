package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.ProjectPriority;
import com.deliverylens.project_task_service.entity.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectRequestDto {

    @NotBlank(message = "Project name is required")
    private String projectName;

    private String description;

    private Long projectManagerId;

    @NotNull(message = "Team Lead ID is required")
    private Long teamLeadId;

    private List<Long> teamMemberIds;

    @NotNull(message = "Project status is required")
    private ProjectStatus status;

    @NotNull(message = "Project priority is required")
    private ProjectPriority priority;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "Planned end date is required")
    private LocalDate plannedEndDate;
}

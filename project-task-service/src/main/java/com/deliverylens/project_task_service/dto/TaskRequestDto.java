package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.TaskPriority;
import com.deliverylens.project_task_service.entity.TaskStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskRequestDto {

    @NotBlank(message = "Task name is required")
    private String taskName;

    private String description;

    @NotNull(message = "Project ID is required")
    private Long projectId;

    @NotNull(message = "Assignee ID is required")
    private Long assigneeId;

    @NotNull(message = "Task status is required")
    private TaskStatus status;

    @NotNull(message = "Task priority is required")
    private TaskPriority priority;

    private LocalDate startDate;

    @NotNull(message = "Due date is required")
    private LocalDate dueDate;

    @Min(
            value = 0,
            message = "Progress percentage cannot be less than 0"
    )
    @Max(
            value = 100,
            message = "Progress percentage cannot be greater than 100"
    )
    private Integer progressPercentage;
}
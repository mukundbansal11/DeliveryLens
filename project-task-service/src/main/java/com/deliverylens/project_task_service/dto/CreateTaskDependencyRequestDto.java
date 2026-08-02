package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.DependencyType;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateTaskDependencyRequestDto {

    @NotNull(
            message = "Source task ID is required"
    )
    private Long sourceTaskId;

    @NotNull(
            message = "Dependent task ID is required"
    )
    private Long dependentTaskId;

    @NotNull(
            message = "Dependency type is required"
    )
    private DependencyType dependencyType;
}
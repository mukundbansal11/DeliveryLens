package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.MilestoneStatus;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class CreateMilestoneRequestDto {

    @NotBlank(
            message = "Milestone name is required"
    )
    private String milestoneName;

    private String description;

    @NotNull(
            message = "Target date is required"
    )
    @FutureOrPresent(
            message = "Target date cannot be in the past"
    )
    private LocalDate targetDate;

    @NotNull(
            message = "Milestone status is required"
    )
    private MilestoneStatus status;

//    @NotNull(
//            message = "Project ID is required"
//    )
//    private Long projectId;
}
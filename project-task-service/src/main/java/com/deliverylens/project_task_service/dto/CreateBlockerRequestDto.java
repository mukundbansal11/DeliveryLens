package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.BlockerSeverity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateBlockerRequestDto {

    @NotBlank(message = "Blocker description is required")
    private String description;

    @NotNull(message = "Blocker severity is required")
    private BlockerSeverity severity;

    @NotNull(message = "Raised by user ID is required")
    private Long raisedByUserId;
}

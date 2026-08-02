package com.deliverylens.project_task_service.dto;

import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CriticalPathResponseDto {

    private Long projectId;

    private int projectDurationDays;

    private LocalDate projectedFinishDate;

    private List<Long> criticalTaskIds;

    private List<TaskScheduleDto> taskSchedule;
}

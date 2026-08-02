package com.deliverylens.impact_analysis_service.dto.client;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
public class CriticalPathResponseDto {

    private Long projectId;

    private int projectDurationDays;

    private LocalDate projectedFinishDate;

    private List<Long> criticalTaskIds;

    private List<TaskScheduleDto> taskSchedule;
}
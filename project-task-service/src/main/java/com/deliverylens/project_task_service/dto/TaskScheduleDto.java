package com.deliverylens.project_task_service.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskScheduleDto {

    private Long taskId;

    private String taskName;

    private int durationDays;

    private int earliestStartDay;

    private int earliestFinishDay;

    private int latestStartDay;

    private int latestFinishDay;

    private int slackDays;

    private boolean critical;
}

package com.deliverylens.impact_analysis_service.dto.client;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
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
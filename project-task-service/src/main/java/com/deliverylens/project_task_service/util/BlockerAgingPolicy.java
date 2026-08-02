package com.deliverylens.project_task_service.util;

import com.deliverylens.project_task_service.entity.BlockerSeverity;

import java.util.Map;

public final class BlockerAgingPolicy {

    private static final Map<BlockerSeverity, Integer> AGE_THRESHOLD_DAYS = Map.of(
            BlockerSeverity.CRITICAL, 1,
            BlockerSeverity.HIGH, 2,
            BlockerSeverity.MEDIUM, 4,
            BlockerSeverity.LOW, 7
    );

    private BlockerAgingPolicy() {
    }

    public static int thresholdDaysFor(BlockerSeverity severity) {
        return AGE_THRESHOLD_DAYS.getOrDefault(severity, 7);
    }

    public static boolean isAging(BlockerSeverity severity, long ageInDays) {
        return ageInDays >= thresholdDaysFor(severity);
    }
}

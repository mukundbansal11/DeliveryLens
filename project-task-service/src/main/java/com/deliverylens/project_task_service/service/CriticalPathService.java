package com.deliverylens.project_task_service.service;

import com.deliverylens.project_task_service.dto.CriticalPathResponseDto;

public interface CriticalPathService {

    CriticalPathResponseDto calculateCriticalPath(Long projectId);
}

package com.deliverylens.project_task_service.service;

import com.deliverylens.project_task_service.dto.BlockerResponseDto;
import com.deliverylens.project_task_service.dto.CreateBlockerRequestDto;

import java.util.List;

public interface BlockerService {

    BlockerResponseDto raiseBlocker(
            Long taskId,
            CreateBlockerRequestDto requestDto
    );

    BlockerResponseDto resolveBlocker(Long blockerId);

    List<BlockerResponseDto> getBlockersByTaskId(Long taskId);

    List<BlockerResponseDto> getBlockersByProjectId(Long projectId);

    List<BlockerResponseDto> getAgingBlockersByProjectId(Long projectId);

    void deleteBlocker(Long id);
}

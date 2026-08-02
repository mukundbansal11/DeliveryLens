package com.deliverylens.project_task_service.serviceimpl;

import com.deliverylens.project_task_service.dto.CreateMilestoneRequestDto;
import com.deliverylens.project_task_service.dto.MilestoneResponseDto;
import com.deliverylens.project_task_service.entity.Milestone;
import com.deliverylens.project_task_service.entity.Project;
import com.deliverylens.project_task_service.exception.ProjectNotFoundException;
import com.deliverylens.project_task_service.mapper.MilestoneMapper;
import com.deliverylens.project_task_service.repository.MilestoneRepository;
import com.deliverylens.project_task_service.repository.ProjectRepository;
import com.deliverylens.project_task_service.service.MilestoneService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.deliverylens.project_task_service.dto.UpdateMilestoneRequestDto;
import com.deliverylens.project_task_service.exception.MilestoneNotFoundException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MilestoneServiceImpl
        implements MilestoneService {

    private final MilestoneRepository
            milestoneRepository;

    private final ProjectRepository
            projectRepository;

    private final MilestoneMapper
            milestoneMapper;

    @Override
    public MilestoneResponseDto createMilestone(
            Long projectId,
            CreateMilestoneRequestDto requestDto
    ) {
        Project project = projectRepository
                .findById(projectId)
                .orElseThrow(() ->
                        new ProjectNotFoundException(
                                "Project not found with ID: "
                                        + projectId
                        )
                );

        Milestone milestone = milestoneMapper
                .toEntity(requestDto);

        milestone.setProject(project);

        Milestone savedMilestone =
                milestoneRepository.save(milestone);

        return milestoneMapper
                .toResponseDto(savedMilestone);
    }

    @Override
    public List<MilestoneResponseDto>
    getMilestonesByProjectId(
            Long projectId
    ) {
        if (!projectRepository.existsById(projectId)) {
            throw new ProjectNotFoundException(
                    "Project not found with ID: "
                            + projectId
            );
        }

        return milestoneRepository
                .findByProjectId(projectId)
                .stream()
                .map(milestoneMapper::toResponseDto)
                .toList();
    }

    @Override
    public MilestoneResponseDto
    getMilestoneById(
            Long milestoneId
    ) {
        Milestone milestone = milestoneRepository
                .findById(milestoneId)
                .orElseThrow(() ->
                        new MilestoneNotFoundException(
                                "Milestone not found with ID: "
                                        + milestoneId
                        )
                );

        return milestoneMapper
                .toResponseDto(milestone);
    }

    @Override
    public MilestoneResponseDto updateMilestone(
            Long milestoneId,
            UpdateMilestoneRequestDto requestDto
    ) {
        Milestone milestone = milestoneRepository
                .findById(milestoneId)
                .orElseThrow(() ->
                        new MilestoneNotFoundException(
                                "Milestone not found with ID: "
                                        + milestoneId
                        )
                );

        milestone.setMilestoneName(
                requestDto.getMilestoneName()
        );

        milestone.setDescription(
                requestDto.getDescription()
        );

        milestone.setTargetDate(
                requestDto.getTargetDate()
        );

        milestone.setStatus(
                requestDto.getStatus()
        );

        Milestone updatedMilestone =
                milestoneRepository.save(milestone);

        return milestoneMapper
                .toResponseDto(updatedMilestone);
    }

    @Override
    public void deleteMilestone(
            Long milestoneId
    ) {
        Milestone milestone = milestoneRepository
                .findById(milestoneId)
                .orElseThrow(() ->
                        new MilestoneNotFoundException(
                                "Milestone not found with ID: "
                                        + milestoneId
                        )
                );

        milestoneRepository.delete(milestone);
    }
}
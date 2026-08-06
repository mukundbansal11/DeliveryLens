package com.deliverylens.project_task_service.serviceimpl;

import com.deliverylens.project_task_service.dto.ProjectRequestDto;
import com.deliverylens.project_task_service.dto.ProjectResponseDto;
import com.deliverylens.project_task_service.entity.Project;
import com.deliverylens.project_task_service.mapper.ProjectMapper;
import com.deliverylens.project_task_service.repository.ProjectRepository;
import com.deliverylens.project_task_service.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.deliverylens.project_task_service.exception.ProjectNotFoundException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;

    @Override
    public ProjectResponseDto createProject(
            ProjectRequestDto requestDto
    ) {
        Project project = ProjectMapper.toEntity(requestDto);

        Project savedProject = projectRepository.save(project);

        return ProjectMapper.toResponseDto(savedProject);
    }

    @Override
    public List<ProjectResponseDto> getAllProjects() {

        return projectRepository.findAll()
                .stream()
                .map(ProjectMapper::toResponseDto)
                .toList();
    }

    @Override
    public ProjectResponseDto getProjectById(Long id) {

        Project project = projectRepository.findById(id)
                .orElseThrow(() ->
                        new ProjectNotFoundException(
                                "Project not found with ID: " + id
                        )
                );

        return ProjectMapper.toResponseDto(project);
    }

    @Override
    public ProjectResponseDto updateProject(
            Long id,
            ProjectRequestDto requestDto
    ) {

        Project project = projectRepository.findById(id)
                .orElseThrow(() ->
                        new ProjectNotFoundException(
                                "Project not found with ID: " + id
                        )
                );

        project.setProjectName(
                requestDto.getProjectName()
        );

        project.setDescription(
                requestDto.getDescription()
        );

        project.setProjectManagerId(
                requestDto.getProjectManagerId()
        );
        project.setTeamLeadId(
                requestDto.getTeamLeadId()
        );

        project.setStatus(
                requestDto.getStatus()
        );

        project.setPriority(
                requestDto.getPriority()
        );

        project.setStartDate(
                requestDto.getStartDate()
        );

        project.setPlannedEndDate(
                requestDto.getPlannedEndDate()
        );

        Project updatedProject =
                projectRepository.save(project);

        return ProjectMapper.toResponseDto(
                updatedProject
        );
    }

    @Override
    public void deleteProject(Long id) {

        Project project = projectRepository.findById(id)
                .orElseThrow(() ->
                        new ProjectNotFoundException(
                                "Project not found with ID: " + id
                        )
                );

        projectRepository.delete(project);
    }
}
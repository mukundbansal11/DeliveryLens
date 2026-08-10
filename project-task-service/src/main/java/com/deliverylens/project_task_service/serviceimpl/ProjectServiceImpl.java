package com.deliverylens.project_task_service.serviceimpl;

import com.deliverylens.project_task_service.dto.ProjectRequestDto;
import com.deliverylens.project_task_service.dto.ProjectResponseDto;
import com.deliverylens.project_task_service.entity.Project;
import com.deliverylens.project_task_service.entity.ProjectMember;
import com.deliverylens.project_task_service.exception.ProjectNotFoundException;
import com.deliverylens.project_task_service.mapper.ProjectMapper;
import com.deliverylens.project_task_service.repository.ProjectMemberRepository;
import com.deliverylens.project_task_service.repository.ProjectRepository;
import com.deliverylens.project_task_service.repository.TaskRepository;
import com.deliverylens.project_task_service.security.UserPrincipal;
import com.deliverylens.project_task_service.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final ProjectMemberRepository projectMemberRepository;

    @Override
    @Transactional
    public ProjectResponseDto createProject(ProjectRequestDto requestDto) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserPrincipal principal) {
            if ("PROJECT_MANAGER".equalsIgnoreCase(principal.getRole())) {
                requestDto.setProjectManagerId(principal.getUserId());
            }
        }

        Project project = ProjectMapper.toEntity(requestDto);
        Project savedProject = projectRepository.save(project);

        List<Long> memberIds = saveProjectMembers(savedProject, requestDto.getTeamMemberIds());

        return ProjectMapper.toResponseDto(savedProject, memberIds);
    }

    @Override
    public List<ProjectResponseDto> getAllProjects() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserPrincipal principal) {
            String role = principal.getRole();
            Long userId = principal.getUserId();

            List<Project> projects;
            if ("PROJECT_MANAGER".equalsIgnoreCase(role)) {
                projects = projectRepository.findByProjectManagerId(userId);
            } else if ("TEAM_LEAD".equalsIgnoreCase(role)) {
                projects = projectRepository.findByTeamLeadId(userId);
            } else if ("TEAM_MEMBER".equalsIgnoreCase(role)) {
                Set<Project> memberProjects = new LinkedHashSet<>(projectMemberRepository.findProjectsByMemberUserId(userId));
                memberProjects.addAll(projectRepository.findProjectsByAssigneeId(userId));
                projects = new ArrayList<>(memberProjects);
            } else {
                projects = List.of();
            }

            return projects.stream()
                    .map(p -> {
                        List<Long> memberIds = fetchMemberIds(p.getId());
                        return ProjectMapper.toResponseDto(p, memberIds);
                    })
                    .toList();
        }

        return projectRepository.findAll()
                .stream()
                .map(p -> ProjectMapper.toResponseDto(p, fetchMemberIds(p.getId())))
                .toList();
    }

    @Override
    public ProjectResponseDto getProjectById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with ID: " + id));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserPrincipal principal) {
            validateProjectAccess(project, principal);
        }

        List<Long> memberIds = fetchMemberIds(project.getId());
        return ProjectMapper.toResponseDto(project, memberIds);
    }

    @Override
    @Transactional
    public ProjectResponseDto updateProject(Long id, ProjectRequestDto requestDto) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with ID: " + id));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserPrincipal principal) {
            validateProjectAccess(project, principal);
            if ("PROJECT_MANAGER".equalsIgnoreCase(principal.getRole())) {
                requestDto.setProjectManagerId(principal.getUserId());
            }
        }

        project.setProjectName(requestDto.getProjectName());
        project.setDescription(requestDto.getDescription());
        project.setProjectManagerId(requestDto.getProjectManagerId());
        project.setTeamLeadId(requestDto.getTeamLeadId());
        project.setStatus(requestDto.getStatus());
        project.setPriority(requestDto.getPriority());
        project.setStartDate(requestDto.getStartDate());
        project.setPlannedEndDate(requestDto.getPlannedEndDate());

        Project updatedProject = projectRepository.save(project);

        // Update Project Members safely
        projectMemberRepository.deleteByProjectId(id);
        List<Long> memberIds = saveProjectMembers(updatedProject, requestDto.getTeamMemberIds());

        return ProjectMapper.toResponseDto(updatedProject, memberIds);
    }

    @Override
    @Transactional
    public void deleteProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with ID: " + id));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserPrincipal principal) {
            validateProjectAccess(project, principal);
        }

        projectMemberRepository.deleteByProjectId(id);
        projectRepository.delete(project);
    }

    private void validateProjectAccess(Project project, UserPrincipal principal) {
        if (principal == null || principal.getUserId() == null) {
            return;
        }

        String role = principal.getRole();
        Long userId = principal.getUserId();

        if ("PROJECT_MANAGER".equalsIgnoreCase(role)) {
            if (!userId.equals(project.getProjectManagerId())) {
                throw new AccessDeniedException("Access denied: You are not authorized to access this project.");
            }
        } else if ("TEAM_LEAD".equalsIgnoreCase(role)) {
            if (project.getTeamLeadId() == null || !userId.equals(project.getTeamLeadId())) {
                throw new AccessDeniedException("Access denied: You are not assigned as Team Lead for this project.");
            }
        } else if ("TEAM_MEMBER".equalsIgnoreCase(role)) {
            boolean isMember = projectMemberRepository.existsByProjectIdAndUserId(project.getId(), userId);
            boolean hasTask = taskRepository.existsByProjectIdAndAssigneeId(project.getId(), userId);
            if (!isMember && !hasTask) {
                throw new AccessDeniedException("Access denied: You are not assigned to this project team.");
            }
        }
    }

    private List<Long> saveProjectMembers(Project project, List<Long> teamMemberIds) {
        if (teamMemberIds == null || teamMemberIds.isEmpty()) {
            return Collections.emptyList();
        }

        // Deduplicate member IDs
        Set<Long> uniqueMemberIds = new LinkedHashSet<>(teamMemberIds);
        List<Long> savedIds = new ArrayList<>();

        for (Long userId : uniqueMemberIds) {
            if (userId != null) {
                ProjectMember pm = ProjectMember.builder()
                        .project(project)
                        .userId(userId)
                        .build();
                projectMemberRepository.save(pm);
                savedIds.add(userId);
            }
        }

        return savedIds;
    }

    private List<Long> fetchMemberIds(Long projectId) {
        return projectMemberRepository.findByProjectId(projectId)
                .stream()
                .map(ProjectMember::getUserId)
                .toList();
    }
}
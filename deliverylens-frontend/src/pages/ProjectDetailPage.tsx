import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Alert,
  Box,
  Card,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import { ArrowBackRounded } from "@mui/icons-material";

import type { Project } from "../types/projectTaskTypes";
import { getProjectById } from "../services/projectService";
import { getAllUsers } from "../services/userService";
import type { UserResponse } from "../services/authService";

import { extractErrorMessage } from "../api/apiError";

import {
  priorityColor,
  projectStatusColor,
} from "../components/project-detail/statusColors";

import TasksTab from "../components/project-detail/TasksTab";
import MilestonesTab from "../components/project-detail/MilestonesTab";
import DependenciesTab from "../components/project-detail/DependenciesTab";
import BlockersTab from "../components/project-detail/BlockersTab";
import CriticalPathTab from "../components/project-detail/CriticalPathTab";
import DelayImpactTab from "../components/project-detail/DelayImpactTab";
import ChangeRequestsTab from "../components/project-detail/ChangeRequestsTab";

import { getLoggedInUserRole } from "../utils/roleUtils";

const ProjectDetailPage = () => {
  const { projectId } = useParams();

  const navigate = useNavigate();

  const id = Number(projectId);

  const role = getLoggedInUserRole();

  const [project, setProject] =
    useState<Project | null>(null);

  const [users, setUsers] =
    useState<UserResponse[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [activeTab, setActiveTab] =
    useState("tasks");

  const canViewCriticalPath =
    role === "PROJECT_MANAGER" ||
    role === "TEAM_LEAD";

  const canAnalyzeDelay =
    role === "PROJECT_MANAGER" ||
    role === "TEAM_LEAD";

  const canViewChangeRequests =
    role === "PROJECT_MANAGER" ||
    role === "TEAM_LEAD";

  useEffect(() => {
    const loadProjectDetails = async () => {
      setLoading(true);

      setErrorMessage("");

      try {
        const [
          projectData,
          usersData,
        ] = await Promise.all([
          getProjectById(id),
          getAllUsers(),
        ]);

        setProject(projectData);

        setUsers(usersData);
      } catch (error) {
        setErrorMessage(
          extractErrorMessage(
            error,
            "Could not load this project."
          )
        );
      } finally {
        setLoading(false);
      }
    };

    if (!Number.isNaN(id)) {
      loadProjectDetails();
    }
  }, [id]);

  const projectManager =
    users.find(
      (user) =>
        user.id ===
        project?.projectManagerId
    );
    const teamLead =
  users.find(
    (user) =>
      user.id ===
      project?.teamLeadId
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",

        p: {
          xs: 2,
          sm: 4,
        },

        backgroundColor:
          "#F8F9FA",
      }}
    >
      <Box
        sx={{
          maxWidth: 1200,

          mx: "auto",
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: "center",
            mb: 3,
          }}
        >
          <IconButton
            onClick={() =>
              navigate("/projects")
            }
            sx={{
              backgroundColor:
                "#FFFFFF",

              border:
                "1px solid #E5E7EB",

              borderRadius:
                "50%",

              color:
                "#0F2922",

              "&:hover": {
                backgroundColor:
                  "#F3F4F6",
              },
            }}
          >
            <ArrowBackRounded />
          </IconButton>

          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              color:
                "#0F2922",

              fontFamily:
                "'Serif', 'Georgia', sans-serif",
            }}
          >
            {project
              ? project.projectName
              : "Project"}
          </Typography>
        </Stack>

        {errorMessage && (
          <Alert
            severity="error"
            sx={{
              mb: 3,

              borderRadius: 2,
            }}
          >
            {errorMessage}
          </Alert>
        )}

        {loading ? (
          <Box
            sx={{
              display:
                "flex",

              justifyContent:
                "center",

              py: 8,
            }}
          >
            <CircularProgress
              sx={{
                color:
                  "#0F2922",
              }}
            />
          </Box>
        ) : project ? (
          <>
            <Card
              elevation={0}
              sx={{
                border:
                  "1px solid #E5E7EB",

                borderRadius:
                  "20px",

                p: 3,

                mb: 3,

                backgroundColor:
                  "#FFFFFF",

                boxShadow:
                  "0px 2px 8px rgba(0, 0, 0, 0.02)",
              }}
            >
              <Stack
                direction={{
                  xs: "column",

                  sm: "row",
                }}
                justifyContent="space-between"
                alignItems={{
                  sm: "center",
                }}
                spacing={2}
              >
                <Box>
                  <Typography
                    variant="body1"
                    sx={{
                      mb: 1,

                      color:
                        "#4B5563",

                      fontWeight:
                        500,
                    }}
                  >
                    {project.description ||
                      "No description provided."}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      mb: 1,

                      color:
                        "#374151",

                      fontWeight:
                        600,
                    }}
                  >
                    👤 Project Manager:{" "}
                    {projectManager
                      ? `${projectManager.firstName} ${projectManager.lastName}`
                      : "Not assigned"}
                  </Typography>

<Typography
  variant="body2"
  sx={{
    mb: 1,
    color: "#374151",
    fontWeight: 600,
  }}
>
  👥 Team Lead:{" "}
  {teamLead
    ? `${teamLead.firstName} ${teamLead.lastName}`
    : "Not assigned"}
</Typography>

<Box sx={{ mb: 1, display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
  <Typography
    variant="body2"
    sx={{
      color: "#374151",
      fontWeight: 600,
    }}
  >
    🧩 Team Members:
  </Typography>
  {users.filter((user) => project?.teamMemberIds?.includes(user.id)).length > 0 ? (
    users
      .filter((user) => project?.teamMemberIds?.includes(user.id))
      .map((m) => (
        <Chip
          key={m.id}
          label={`${m.firstName} ${m.lastName}`}
          size="small"
          sx={{ bgcolor: "#F3F4F6", fontWeight: 600, color: "#374151" }}
        />
      ))
  ) : (
    <Typography variant="caption" color="text.secondary">
      None assigned
    </Typography>
  )}
</Box>

                  <Typography
                    variant="body2"
                    sx={{
                      color:
                        "#6B7280",

                      fontWeight:
                        500,
                    }}
                  >
                    📅 {project.startDate}
                    {" → "}
                    {project.plannedEndDate}
                  </Typography>
                </Box>

                <Stack
                  direction="row"
                  spacing={1}
                >
                  <Chip
                    label={
                      project.status
                        .replaceAll(
                          "_",
                          " "
                        )
                    }
                    color={
                      projectStatusColor[
                        project.status
                      ]
                    }
                    sx={{
                      fontWeight:
                        600,

                      textTransform:
                        "uppercase",
                    }}
                  />

                  <Chip
                    label={
                      project.priority
                    }
                    color={
                      priorityColor[
                        project.priority
                      ]
                    }
                    sx={{
                      fontWeight:
                        600,

                      textTransform:
                        "uppercase",
                    }}
                  />
                </Stack>
              </Stack>
            </Card>

            <Card
              elevation={0}
              sx={{
                border:
                  "1px solid #E5E7EB",

                borderRadius:
                  "20px",

                backgroundColor:
                  "#FFFFFF",

                boxShadow:
                  "0px 2px 8px rgba(0, 0, 0, 0.02)",

                overflow:
                  "hidden",
              }}
            >
              <Tabs
                value={activeTab}
                onChange={(
                  _event,
                  value
                ) =>
                  setActiveTab(
                    value
                  )
                }
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  px: 2,

                  pt: 1,

                  borderBottom:
                    "1px solid #E5E7EB",

                  "& .MuiTabs-indicator":
                    {
                      backgroundColor:
                        "#0F2922",

                      height:
                        "3px",

                      borderRadius:
                        "3px 3px 0 0",
                    },

                  "& .MuiTab-root":
                    {
                      textTransform:
                        "none",

                      fontWeight:
                        600,

                      fontSize:
                        "0.95rem",

                      color:
                        "#6B7280",

                      "&.Mui-selected":
                        {
                          color:
                            "#0F2922",
                        },
                    },
                }}
              >
                <Tab
                  value="tasks"
                  label="Tasks"
                />

                <Tab
                  value="milestones"
                  label="Milestones"
                />

                <Tab
                  value="dependencies"
                  label="Dependencies"
                />

                <Tab
                  value="blockers"
                  label="Blockers"
                />

                {canViewCriticalPath && (
                  <Tab
                    value="critical-path"
                    label="Critical Path"
                  />
                )}

                {canAnalyzeDelay && (
                  <Tab
                    value="delay-impact"
                    label="Delay Impact"
                  />
                )}

                {canViewChangeRequests && (
                  <Tab
                    value="change-requests"
                    label="Change Requests"
                  />
                )}
              </Tabs>

              <Box
                sx={{
                  p: 3,
                }}
              >
                {activeTab ===
                  "tasks" && (
                  <TasksTab
                    projectId={id}
                  />
                )}

                {activeTab ===
                  "milestones" && (
                  <MilestonesTab
                    projectId={id}
                  />
                )}

                {activeTab ===
                  "dependencies" && (
                  <DependenciesTab
                    projectId={id}
                  />
                )}

                {activeTab ===
                  "blockers" && (
                  <BlockersTab
                    projectId={id}
                  />
                )}

                {activeTab ===
                  "critical-path" &&
                  canViewCriticalPath && (
                    <CriticalPathTab
                      projectId={id}
                    />
                  )}

                {activeTab ===
                  "delay-impact" &&
                  canAnalyzeDelay && (
                    <DelayImpactTab
                      projectId={id}
                    />
                  )}

                {activeTab ===
                  "change-requests" &&
                  canViewChangeRequests && (
                    <ChangeRequestsTab
                      projectId={id}
                    />
                  )}
              </Box>
            </Card>
          </>
        ) : null}
      </Box>
    </Box>
  );
};

export default ProjectDetailPage;
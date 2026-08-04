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
import { extractErrorMessage } from "../api/apiError";
import { priorityColor, projectStatusColor } from "../components/project-detail/statusColors";
import TasksTab from "../components/project-detail/TasksTab";
import MilestonesTab from "../components/project-detail/MilestonesTab";
import DependenciesTab from "../components/project-detail/DependenciesTab";
import BlockersTab from "../components/project-detail/BlockersTab";
import CriticalPathTab from "../components/project-detail/CriticalPathTab";
import DelayImpactTab from "../components/project-detail/DelayImpactTab";
import ChangeRequestsTab from "../components/project-detail/ChangeRequestsTab";

const ProjectDetailPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const id = Number(projectId);

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const data = await getProjectById(id);
        setProject(data);
      } catch (error) {
        setErrorMessage(extractErrorMessage(error, "Could not load this project."));
      } finally {
        setLoading(false);
      }
    };

    if (!Number.isNaN(id)) {
      load();
    }
  }, [id]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 2, sm: 4 },
        background: "linear-gradient(145deg, #F5F7FB 0%, #EEF2FF 100%)",
      }}
    >
      <Box sx={{ maxWidth: 1200, mx: "auto" }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 3 }}>
          <IconButton onClick={() => navigate("/projects")}>
            <ArrowBackRounded />
          </IconButton>
          <Typography variant="h5" fontWeight={800}>
            {project ? project.projectName : "Project"}
          </Typography>
        </Stack>

        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : project ? (
          <>
            <Card
              elevation={0}
              sx={{ border: "1px solid #E6EAF0", borderRadius: 4, p: 3, mb: 3 }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ sm: "center" }}
                spacing={2}
              >
                <Box>
                  <Typography color="text.secondary" sx={{ mb: 1 }}>
                    {project.description || "No description provided."}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {project.startDate} → {project.plannedEndDate}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1}>
                  <Chip
                    label={project.status.replaceAll("_", " ")}
                    color={projectStatusColor[project.status]}
                  />
                  <Chip
                    label={project.priority}
                    color={priorityColor[project.priority]}
                  />
                </Stack>
              </Stack>
            </Card>

            <Card elevation={0} sx={{ border: "1px solid #E6EAF0", borderRadius: 4 }}>
              <Tabs
                value={activeTab}
                onChange={(_e, value) => setActiveTab(value)}
                sx={{ px: 2, borderBottom: "1px solid #E6EAF0" }}
              >
                <Tab label="Tasks" />
                <Tab label="Milestones" />
                <Tab label="Dependencies" />
                <Tab label="Blockers" />
                <Tab label="Critical Path" />
                <Tab label="Delay Impact" />
                <Tab label="Change Requests" />
              </Tabs>

              <Box sx={{ p: 3 }}>
                {activeTab === 0 && <TasksTab projectId={id} />}
                {activeTab === 1 && <MilestonesTab projectId={id} />}
                {activeTab === 2 && <DependenciesTab projectId={id} />}
                {activeTab === 3 && <BlockersTab projectId={id} />}
                {activeTab === 4 && <CriticalPathTab projectId={id} />}
                {activeTab === 5 && <DelayImpactTab projectId={id} />}
                {activeTab === 6 && <ChangeRequestsTab projectId={id} />}
              </Box>
            </Card>
          </>
        ) : null}
      </Box>
    </Box>
  );
};

export default ProjectDetailPage;

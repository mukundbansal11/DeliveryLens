import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  AddRounded,
  ArrowBackRounded,
  FolderOpenRounded,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import type { Project, ProjectRequest } from "../types/projectTaskTypes";
import { createProject, getAllProjects } from "../services/projectService";
import { extractErrorMessage } from "../api/apiError";
import { projectStatusColor, priorityColor } from "../components/project-detail/statusColors";

const emptyForm: ProjectRequest = {
  projectName: "",
  description: "",
  projectManagerId: 0,
  status: "PLANNED",
  priority: "MEDIUM",
  startDate: "",
  plannedEndDate: "",
};

const ProjectsPage = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<ProjectRequest>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadProjects = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await getAllProjects();
      setProjects(data);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(error, "Could not load projects.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreateProject = async () => {
    setFormError("");

    if (
      !form.projectName ||
      !form.projectManagerId ||
      !form.startDate ||
      !form.plannedEndDate
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    setSaving(true);

    try {
      await createProject(form);
      setDialogOpen(false);
      setForm(emptyForm);
      loadProjects();
    } catch (error) {
      setFormError(
        extractErrorMessage(error, "Could not create the project.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 2, sm: 4 },
        background: "linear-gradient(145deg, #F5F7FB 0%, #EEF2FF 100%)",
      }}
    >
      <Box sx={{ maxWidth: 1200, mx: "auto" }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 4 }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <IconButton onClick={() => navigate("/dashboard")}>
              <ArrowBackRounded />
            </IconButton>

            <Box>
              <Typography variant="h4" fontWeight={800}>
                Projects
              </Typography>
              <Typography color="text.secondary">
                All projects you have access to
              </Typography>
            </Box>
          </Stack>

          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => setDialogOpen(true)}
          >
            New Project
          </Button>
        </Stack>

        {errorMessage && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {errorMessage}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : projects.length === 0 ? (
          <Card
            elevation={0}
            sx={{ border: "1px solid #E6EAF0", borderRadius: 4, p: 6 }}
          >
            <Stack alignItems="center" spacing={1.5}>
              <FolderOpenRounded sx={{ fontSize: 42, color: "text.secondary" }} />
              <Typography fontWeight={700}>No projects yet</Typography>
              <Typography color="text.secondary">
                Create your first project to get started.
              </Typography>
            </Stack>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {projects.map((project) => (
              <Grid key={project.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card
                  elevation={0}
                  sx={{ border: "1px solid #E6EAF0", borderRadius: 4, height: "100%" }}
                >
                  <CardActionArea
                    onClick={() => navigate(`/projects/${project.id}`)}
                    sx={{ height: "100%", p: 0.5 }}
                  >
                    <CardContent>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        sx={{ mb: 1.5 }}
                      >
                        <Typography variant="h6" fontWeight={800}>
                          {project.projectName}
                        </Typography>
                        <Chip
                          size="small"
                          label={project.priority}
                          color={priorityColor[project.priority]}
                        />
                      </Stack>

                      <Typography
                        color="text.secondary"
                        sx={{
                          mb: 2,
                          minHeight: 40,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                        }}
                      >
                        {project.description || "No description provided."}
                      </Typography>

                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          size="small"
                          label={project.status.replaceAll("_", " ")}
                          color={projectStatusColor[project.status]}
                        />
                        <Typography variant="body2" color="text.secondary">
                          Due {project.plannedEndDate}
                        </Typography>
                      </Stack>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight={800}>New Project</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              label="Project name"
              value={form.projectName}
              onChange={(e) =>
                setForm({ ...form, projectName: e.target.value })
              }
              required
            />

            <TextField
              label="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              multiline
              minRows={2}
            />

            <TextField
              label="Project Manager ID"
              type="number"
              value={form.projectManagerId || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  projectManagerId: Number(e.target.value),
                })
              }
              required
              helperText="ID of the user (from identity-access-service) who owns this project"
            />

            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Status"
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as ProjectRequest["status"],
                  })
                }
              >
                {["PLANNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"].map(
                  (option) => (
                    <MenuItem key={option} value={option}>
                      {option.replaceAll("_", " ")}
                    </MenuItem>
                  )
                )}
              </TextField>

              <TextField
                select
                label="Priority"
                value={form.priority}
                onChange={(e) =>
                  setForm({
                    ...form,
                    priority: e.target.value as ProjectRequest["priority"],
                  })
                }
              >
                {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack direction="row" spacing={2}>
              <TextField
                label="Start date"
                type="date"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
                required
              />

              <TextField
                label="Planned end date"
                type="date"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.plannedEndDate}
                onChange={(e) =>
                  setForm({ ...form, plannedEndDate: e.target.value })
                }
                required
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateProject}
            disabled={saving}
          >
            {saving ? "Creating..." : "Create Project"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProjectsPage;

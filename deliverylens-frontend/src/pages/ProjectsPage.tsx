import { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardActionArea, CardContent, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { AddRounded, ArrowBackRounded, CalendarTodayRounded, FolderOpenRounded } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import type { Project, ProjectRequest } from "../types/projectTaskTypes";
import { createProject, getAllProjects } from "../services/projectService";
import { getAllUsers } from "../services/userService";
import type { UserResponse } from "../services/authService";
import { extractErrorMessage } from "../api/apiError";
import { projectStatusColor, priorityColor } from "../components/project-detail/statusColors";
import { getLoggedInUserRole } from "../utils/roleUtils";

const emptyForm: ProjectRequest = {
  projectName: "", description: "", projectManagerId: 0,
  status: "PLANNED", priority: "MEDIUM", startDate: "", plannedEndDate: ""
};

const ProjectsPage = () => {
  const navigate = useNavigate();
  const role = getLoggedInUserRole();
  const canCreateProject = role === "PROJECT_MANAGER";

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [projectManagers, setProjectManagers] = useState<UserResponse[]>([]);
  const [loadingProjectManagers, setLoadingProjectManagers] = useState(false);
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
      setErrorMessage(extractErrorMessage(error, "Could not load projects."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProjects(); }, []);

  const loadProjectManagers = async () => {
    setLoadingProjectManagers(true);
    try {
      const users = await getAllUsers();
      setProjectManagers(users.filter((u) => u.role === "PROJECT_MANAGER"));
    } catch (error) {
      setFormError(extractErrorMessage(error, "Could not load project managers."));
    } finally {
      setLoadingProjectManagers(false);
    }
  };

  const openCreateDialog = async () => {
    setForm(emptyForm); setFormError(""); setDialogOpen(true);
    await loadProjectManagers();
  };

  const closeCreateDialog = () => {
    if (saving) return;
    setDialogOpen(false); setForm(emptyForm); setFormError("");
  };

  const handleCreateProject = async () => {
    setFormError("");
    if (!canCreateProject) { setFormError("You are not authorized to create projects."); return; }
    if (!form.projectName.trim() || !form.projectManagerId || !form.startDate || !form.plannedEndDate) {
      setFormError("Please fill in all required fields."); return;
    }
    if (new Date(form.plannedEndDate) < new Date(form.startDate)) {
      setFormError("Planned end date cannot be before the start date."); return;
    }
    setSaving(true);
    try {
      await createProject({ ...form, projectName: form.projectName.trim(), description: form.description.trim() });
      setDialogOpen(false); setForm(emptyForm);
      await loadProjects();
    } catch (error) {
      setFormError(extractErrorMessage(error, "Could not create the project."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 2.5, sm: 4 }, bgcolor: "#FBFBF9" }}>
      <Box sx={{ maxWidth: 1200, mx: "auto" }}>
        
        {/* Header Section */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <IconButton 
              onClick={() => navigate("/dashboard")} 
              sx={{ bgcolor: "#FFFFFF", border: "1px solid #E6E6E1", borderRadius: 2, p: 1, "&:hover": { bgcolor: "#F4F4F0" } }}
            >
              <ArrowBackRounded sx={{ fontSize: 20, color: "#16332E" }} />
            </IconButton>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: "'Fraunces', serif", color: "#15171B", letterSpacing: "-0.02em" }}>
                Projects
              </Typography>
              <Typography variant="body2" sx={{ color: "#5B5F68", fontFamily: "'Inter', sans-serif" }}>
                Overview of active delivery projects and commitments
              </Typography>
            </Box>
          </Stack>

          {canCreateProject && (
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={openCreateDialog}
              sx={{
                bgcolor: "#16332E", color: "#FFFFFF", textTransform: "none", fontWeight: 600, px: 2.5, py: 1, borderRadius: 2.5,
                boxShadow: "none", "&:hover": { bgcolor: "#112925", boxShadow: "none" }
              }}
            >
              New Project
            </Button>
          )}
        </Stack>

        {errorMessage && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{errorMessage}</Alert>}

        {/* Loading / Empty / Grid Views */}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
            <CircularProgress sx={{ color: "#16332E" }} />
          </Box>
        ) : projects.length === 0 ? (
          <Card elevation={0} sx={{ border: "1px solid #E6E6E1", borderRadius: 3, p: 6, bgcolor: "#FFFFFF", textAlign: "center" }}>
            <Stack alignItems="center" spacing={1.5}>
              <FolderOpenRounded sx={{ fontSize: 44, color: "#9EA2AA" }} />
              <Typography fontWeight={700} sx={{ color: "#15171B", fontFamily: "'Inter', sans-serif" }}>
                No projects found
              </Typography>
              <Typography variant="body2" sx={{ color: "#5B5F68", maxWidth: 360 }}>
                There are currently no registered projects in your workspace scope.
              </Typography>
            </Stack>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {projects.map((project) => (
              <Grid key={project.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid #E6E6E1", borderRadius: 3, bgcolor: "#FFFFFF", height: "100%",
                    transition: "all 0.2s ease-in-out", "&:hover": { borderColor: "#A3B18A", transform: "translateY(-2px)" }
                  }}
                >
                  <CardActionArea onClick={() => navigate(`/projects/${project.id}`)} sx={{ height: "100%", p: 2 }}>
                    <CardContent sx={{ p: "8px !important", display: "flex", flexDirection: "column", height: "100%" }}>
                      
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1} sx={{ mb: 1.5 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: "#15171B", fontSize: "1.05rem", fontFamily: "'Inter', sans-serif" }}>
                          {project.projectName}
                        </Typography>
                        <Chip size="small" label={project.priority} color={priorityColor[project.priority]} sx={{ fontWeight: 600, fontSize: "0.72rem" }} />
                      </Stack>

                      <Typography
                        variant="body2"
                        sx={{
                          color: "#5B5F68", mb: 2.5, flexGrow: 1, minHeight: 40, display: "-webkit-box",
                          WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", textOverflow: "ellipsis", fontSize: "0.875rem"
                        }}
                      >
                        {project.description || "No project description provided."}
                      </Typography>

                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 1.5, borderTop: "1px solid #F0F0EC" }}>
                        <Chip
                          size="small"
                          label={project.status.replaceAll("_", " ")}
                          color={projectStatusColor[project.status]}
                          variant="outlined"
                          sx={{ fontWeight: 600, fontSize: "0.72rem" }}
                        />
                        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: "#727782" }}>
                          <CalendarTodayRounded sx={{ fontSize: 13 }} />
                          <Typography variant="caption" sx={{ fontWeight: 500, fontSize: "0.78rem" }}>
                            Due {project.plannedEndDate}
                          </Typography>
                        </Stack>
                      </Stack>

                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* New Project Modal */}
      <Dialog open={dialogOpen} onClose={closeCreateDialog} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: "'Fraunces', serif", color: "#15171B", pb: 1 }}>
          Create New Project
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {formError && <Alert severity="error" sx={{ borderRadius: 2 }}>{formError}</Alert>}

            <TextField label="Project Name" value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} required fullWidth />
            <TextField label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} multiline minRows={2} fullWidth />
            
            <TextField
              select label="Project Manager" value={form.projectManagerId || ""}
              onChange={(e) => setForm({ ...form, projectManagerId: Number(e.target.value) })}
              required fullWidth disabled={loadingProjectManagers}
              helperText={loadingProjectManagers ? "Loading managers..." : "Select lead Project Manager"}
            >
              <MenuItem value="" disabled>Select Project Manager</MenuItem>
              {projectManagers.map((m) => (
                <MenuItem key={m.id} value={m.id}>{m.firstName} {m.lastName} ({m.email})</MenuItem>
              ))}
            </TextField>

            {!loadingProjectManagers && projectManagers.length === 0 && (
              <Alert severity="warning" sx={{ borderRadius: 2 }}>No registered Project Managers found.</Alert>
            )}

            <Stack direction="row" spacing={2}>
              <TextField
                select label="Status" value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProjectRequest["status"] })} fullWidth
              >
                {["PLANNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"].map((opt) => (
                  <MenuItem key={opt} value={opt}>{opt.replaceAll("_", " ")}</MenuItem>
                ))}
              </TextField>

              <TextField
                select label="Priority" value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as ProjectRequest["priority"] })} fullWidth
              >
                {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((opt) => (
                  <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField label="Start Date" type="date" slotProps={{ inputLabel: { shrink: true } }} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required fullWidth />
              <TextField label="Planned End Date" type="date" slotProps={{ inputLabel: { shrink: true } }} value={form.plannedEndDate} onChange={(e) => setForm({ ...form, plannedEndDate: e.target.value })} required fullWidth />
            </Stack>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={closeCreateDialog} disabled={saving} sx={{ color: "#5B5F68", textTransform: "none", fontWeight: 600 }}>Cancel</Button>
          <Button
            variant="contained" onClick={handleCreateProject}
            disabled={saving || loadingProjectManagers || projectManagers.length === 0}
            sx={{ bgcolor: "#16332E", color: "#FFFFFF", textTransform: "none", fontWeight: 600, px: 3, borderRadius: 2, "&:hover": { bgcolor: "#112925" } }}
          >
            {saving ? "Creating..." : "Create Project"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProjectsPage;
import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import {
  FavoriteRounded,
  RefreshRounded,
  CheckCircleOutlineRounded,
  WarningAmberRounded,
  ErrorOutlineRounded,
} from "@mui/icons-material";

import {
  calculateHealth,
  getLatestHealth,
} from "../services/healthRiskService";
import { getAllProjects } from "../services/projectService";
import type { HealthRisk } from "../types/healthRiskTypes";
import type { Project } from "../types/projectTaskTypes";

const HealthRiskPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [healthData, setHealthData] = useState<HealthRisk | null>(null);

  const [loadingProjects, setLoadingProjects] = useState<boolean>(true);
  const [loadingHealth, setLoadingHealth] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoadingProjects(true);
      setError("");
      const response = await getAllProjects();
      setProjects(response);
    } catch {
      setError("Unable to load project list.");
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleProjectChange = async (projectId: string) => {
    setSelectedProjectId(projectId);
    setHealthData(null);
    setError("");

    if (!projectId) return;

    try {
      setLoadingHealth(true);
      const response = await getLatestHealth(Number(projectId));
      setHealthData(response);
    } catch {
      setHealthData(null);
    } finally {
      setLoadingHealth(false);
    }
  };

  const handleCalculateHealth = async () => {
    if (!selectedProjectId) {
      setError("Please select a project.");
      return;
    }

    try {
      setLoadingHealth(true);
      setError("");
      const response = await calculateHealth(Number(selectedProjectId));
      setHealthData(response);
    } catch {
      setError("Unable to calculate project health.");
    } finally {
      setLoadingHealth(false);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status?.toUpperCase()) {
      case "GREEN":
        return {
          chipColor: "success" as const,
          bgColor: "#f0fdf4",
          borderColor: "#bbf7d0",
          textColor: "#15803d",
          label: "HEALTHY (GREEN)",
          icon: <CheckCircleOutlineRounded sx={{ color: "#16a34a" }} />,
        };
      case "YELLOW":
        return {
          chipColor: "warning" as const,
          bgColor: "#fefce8",
          borderColor: "#fef08a",
          textColor: "#a16207",
          label: "WARNING (YELLOW)",
          icon: <WarningAmberRounded sx={{ color: "#ca8a04" }} />,
        };
      case "RED":
        return {
          chipColor: "error" as const,
          bgColor: "#fef2f2",
          borderColor: "#fecaca",
          textColor: "#b91c1c",
          label: "CRITICAL (RED)",
          icon: <ErrorOutlineRounded sx={{ color: "#dc2626" }} />,
        };
      default:
        return {
          chipColor: "default" as const,
          bgColor: "#f8fafc",
          borderColor: "#e2e8f0",
          textColor: "#475569",
          label: status || "N/A",
          icon: null,
        };
    }
  };

  const statusConfig = healthData
    ? getStatusConfig(healthData.healthStatus)
    : null;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 2, sm: 4 },
        backgroundColor: "#F8F9FA",
      }}
    >
      <Box sx={{ maxWidth: 1100, mx: "auto", pb: 4 }}>
        {/* Top Header */}
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              letterSpacing: "-0.5px",
              color: "#0F2922",
              fontFamily: "'Serif', 'Georgia', sans-serif",
            }}
          >
            Project Health & Risk
          </Typography>
          <Typography color="#6B7280" variant="body1" sx={{ mt: 0.5 }}>
            Calculate and review the real-time operational health status of your active projects.
          </Typography>
        </Box>

        {/* Error Message */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Project Selector Box */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid #E6EAF0",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.03)",
            mb: 4,
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              variant="subtitle2"
              fontWeight={700}
              color="text.secondary"
              sx={{ mb: 2, textTransform: "uppercase", letterSpacing: "0.5px" }}
            >
              Select Active Project
            </Typography>

            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 8 }}>
                <FormControl fullWidth size="medium" disabled={loadingProjects}>
                  <InputLabel id="project-select-label">Project</InputLabel>
                  <Select
                    labelId="project-select-label"
                    value={selectedProjectId}
                    label="Project"
                    onChange={(e) => handleProjectChange(e.target.value)}
                    sx={{
                      borderRadius: 2,
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#0F2922",
                      },
                    }}
                  >
                    {projects.map((project) => (
                      <MenuItem key={project.id} value={project.id}>
                        {project.projectName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <Button
                  fullWidth
                  variant="contained"
                  disableElevation
                  startIcon={
                    loadingHealth ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <RefreshRounded />
                    )
                  }
                  disabled={loadingHealth || !selectedProjectId}
                  onClick={handleCalculateHealth}
                  sx={{
                    height: 56,
                    borderRadius: 2,
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    textTransform: "none",
                    backgroundColor: "#0F2922",
                    color: "#FFFFFF",
                    "&:hover": {
                      backgroundColor: "#0A1D18",
                    },
                  }}
                >
                  {loadingHealth ? "Calculating..." : "Calculate Health"}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Loading Spinner */}
        {loadingHealth && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress size={36} sx={{ color: "#0F2922" }} />
          </Box>
        )}

        {/* Empty State */}
        {!loadingHealth && selectedProjectId && !healthData && !error && (
          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px dashed #CBD5E1",
              p: 4,
              textAlign: "center",
              backgroundColor: "#F8FAFC",
            }}
          >
            <Typography variant="body1" fontWeight={600} color="text.secondary">
              No cached health record for this project.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Click <strong>"Calculate Health"</strong> above to trigger backend analysis.
            </Typography>
          </Card>
        )}

        {/* Health Metrics Grid */}
        {!loadingHealth && healthData && statusConfig && (
          <Grid container spacing={3}>
            {/* Health Score Card */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  border: "1px solid #E6EAF0",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.03)",
                }}
              >
                <CardContent
                  sx={{
                    p: 4,
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                    justify: "space-between",
                  }}
                >
                  <Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                      <FavoriteRounded sx={{ color: "#EF4444", fontSize: 22 }} />
                      <Typography
                        fontWeight={700}
                        color="text.secondary"
                        variant="subtitle2"
                        sx={{ textTransform: "uppercase", letterSpacing: "0.5px" }}
                      >
                        Health Score
                      </Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, my: 1 }}>
                      <Typography
                        variant="h1"
                        fontWeight={900}
                        sx={{ letterSpacing: "-2px", color: "#0F2922", lineHeight: 1 }}
                      >
                        {healthData.healthScore}
                      </Typography>
                      <Typography variant="h6" color="text.secondary" fontWeight={600}>
                        / 100
                      </Typography>
                    </Box>
                  </Box>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 3, display: "block" }}
                  >
                    Quantified health evaluation metric based on active deliverables.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Current Health Status Card */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  border: "1px solid #E6EAF0",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.03)",
                }}
              >
                <CardContent
                  sx={{
                    p: 4,
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                    justify: "space-between",
                  }}
                >
                  <Box>
                    <Typography
                      fontWeight={700}
                      color="text.secondary"
                      variant="subtitle2"
                      sx={{ mb: 2.5, textTransform: "uppercase", letterSpacing: "0.5px" }}
                    >
                      Current Health Status
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        p: 2,
                        borderRadius: 2.5,
                        backgroundColor: statusConfig.bgColor,
                        border: `1px solid ${statusConfig.borderColor}`,
                        width: "fit-content",
                      }}
                    >
                      {statusConfig.icon}
                      <Typography
                        fontWeight={800}
                        variant="h6"
                        sx={{ color: statusConfig.textColor, fontSize: "1.1rem" }}
                      >
                        {statusConfig.label}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 3, display: "block" }}
                  >
                    Calculated using deterministic Java business rules engine.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
    </Box>
  );
};

export default HealthRiskPage;
import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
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
  ReportProblemRounded,
  FormatListNumberedRounded,
} from "@mui/icons-material";

import {
  calculateHealth,
  getLatestHealth,
} from "../services/healthRiskService";
import { getAllProjects } from "../services/projectService";
import type { HealthRisk, RiskFactor } from "../types/healthRiskTypes";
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
      const response = await calculateHealth(Number(projectId));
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

  const getSeverityChipColor = (severity: string) => {
    switch (severity?.toUpperCase()) {
      case "CRITICAL":
        return "error";
      case "HIGH":
        return "warning";
      case "MEDIUM":
        return "info";
      default:
        return "default";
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
            Project Health & Risk Intelligence
          </Typography>
          <Typography color="#6B7280" variant="body1" sx={{ mt: 0.5 }}>
            Deterministic multi-factor health scoring and real-time risk factor analysis.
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
              Click <strong>"Calculate Health"</strong> above to trigger multi-factor analysis.
            </Typography>
          </Card>
        )}

        {/* Health Metrics & Breakdown */}
        {!loadingHealth && healthData && statusConfig && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* Top Score Cards */}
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
                      justifyContent: "space-between",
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
                      Quantified evaluation based on Schedule, Blockers, Critical Path, and Delay Impact.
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

                      <Typography variant="body2" sx={{ mt: 2, color: statusConfig.textColor, fontWeight: 600 }}>
                        {healthData.healthStatus === "GREEN"
                          ? "Project is healthy and on schedule with low delivery risk."
                          : healthData.healthStatus === "YELLOW"
                          ? "Project has moderate delivery risk and requires management attention."
                          : "Project is at critical delivery risk and requires immediate intervention."}
                      </Typography>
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

            {/* Deductions Category Breakdown */}
            {healthData.categoryDeductions && (
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: "1px solid #E6EAF0",
                  backgroundColor: "#FFFFFF",
                  p: 3,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", mb: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <FormatListNumberedRounded sx={{ color: "#0F2922" }} />
                    <Typography variant="h6" fontWeight={700} color="#0F2922">
                      Why is the score {healthData.healthScore}?
                    </Typography>
                  </Box>
                  <Chip
                    label={`Formula: 100 - ${healthData.categoryDeductions.totalDeduction} = ${healthData.healthScore}`}
                    variant="outlined"
                    sx={{ fontWeight: 700, color: "#0F2922", borderColor: "#CBD5E1" }}
                  />
                </Box>

                <Grid container spacing={3}>
                  {/* Task / Schedule Health */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Box sx={{ p: 2, bgcolor: "#F8FAFC", borderRadius: 2, border: "1px solid #E2E8F0" }}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase" }}>
                        Task Schedule (Cap 30)
                      </Typography>
                      <Typography variant="h5" fontWeight={800} color="#0F2922" sx={{ my: 1 }}>
                        -{healthData.categoryDeductions.taskScheduleDeduction} pts
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(100, (healthData.categoryDeductions.taskScheduleDeduction / 30) * 100)}
                        color="warning"
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  </Grid>

                  {/* Blocker Health */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Box sx={{ p: 2, bgcolor: "#F8FAFC", borderRadius: 2, border: "1px solid #E2E8F0" }}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase" }}>
                        Blockers (Cap 30)
                      </Typography>
                      <Typography variant="h5" fontWeight={800} color="#0F2922" sx={{ my: 1 }}>
                        -{healthData.categoryDeductions.blockerDeduction} pts
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(100, (healthData.categoryDeductions.blockerDeduction / 30) * 100)}
                        color="error"
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  </Grid>

                  {/* Critical Path Health */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Box sx={{ p: 2, bgcolor: "#F8FAFC", borderRadius: 2, border: "1px solid #E2E8F0" }}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase" }}>
                        Critical Path (Cap 25)
                      </Typography>
                      <Typography variant="h5" fontWeight={800} color="#0F2922" sx={{ my: 1 }}>
                        -{healthData.categoryDeductions.criticalPathDeduction} pts
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(100, (healthData.categoryDeductions.criticalPathDeduction / 25) * 100)}
                        color="error"
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  </Grid>

                  {/* Delay Impact */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Box sx={{ p: 2, bgcolor: "#F8FAFC", borderRadius: 2, border: "1px solid #E2E8F0" }}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase" }}>
                        Delay Impact (Cap 15)
                      </Typography>
                      <Typography variant="h5" fontWeight={800} color="#0F2922" sx={{ my: 1 }}>
                        -{healthData.categoryDeductions.delayImpactDeduction} pts
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(100, (healthData.categoryDeductions.delayImpactDeduction / 15) * 100)}
                        color="info"
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  </Grid>
                </Grid>
              </Card>
            )}

            {/* Ranked Risk Factors Section */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                border: "1px solid #E6EAF0",
                backgroundColor: "#FFFFFF",
                p: 3,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                <ReportProblemRounded sx={{ color: "#DC2626" }} />
                <Typography variant="h6" fontWeight={700} color="#0F2922">
                  Ranked Delivery Risk Factors
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Dynamically identified risk conditions ranked by impact on delivery schedule.
              </Typography>

              {(!healthData.riskFactors || healthData.riskFactors.length === 0) ? (
                <Box
                  sx={{
                    p: 4,
                    textAlign: "center",
                    bgcolor: "#F0FDF4",
                    borderRadius: 2.5,
                    border: "1px solid #BBF7D0",
                  }}
                >
                  <CheckCircleOutlineRounded sx={{ color: "#16A34A", fontSize: 36, mb: 1 }} />
                  <Typography variant="subtitle1" fontWeight={700} color="#15803D">
                    No significant risks identified for this project.
                  </Typography>
                  <Typography variant="body2" color="#166534">
                    All tasks, blockers, and critical path schedules are currently within healthy thresholds.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {healthData.riskFactors.map((risk: RiskFactor, index: number) => (
                    <Card
                      key={index}
                      elevation={0}
                      sx={{
                        p: 2.5,
                        borderRadius: 2,
                        border: "1px solid #E2E8F0",
                        backgroundColor: "#F8FAFC",
                        "&:hover": {
                          borderColor: "#CBD5E1",
                          boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
                        },
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 1 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Chip
                            label={risk.severity}
                            size="small"
                            color={getSeverityChipColor(risk.severity)}
                            sx={{ fontWeight: 800, fontSize: "0.75rem", borderRadius: 1.5 }}
                          />
                          <Typography variant="subtitle1" fontWeight={700} color="#0F2922">
                            {risk.title}
                          </Typography>
                        </Box>

                        <Chip
                          label={risk.sourceCategory.replace("_", " ")}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: "0.7rem", fontWeight: 600, color: "#475569" }}
                        />
                      </Box>

                      <Divider sx={{ my: 1.5, borderColor: "#E2E8F0" }} />

                      <Typography variant="body2" color="text.secondary">
                        {risk.impactDescription}
                      </Typography>
                    </Card>
                  ))}
                </Box>
              )}
            </Card>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default HealthRiskPage;
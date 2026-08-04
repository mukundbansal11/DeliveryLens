import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, FormControl, Grid, InputLabel, MenuItem, Select, Typography } from "@mui/material";
import { AutoAwesomeOutlined, LightbulbOutlined, PsychologyOutlined, HealthAndSafetyOutlined, StorageOutlined } from "@mui/icons-material";
import { useEffect, useState } from "react";

import { generateAiInsight } from "../services/aiInsightService";
import { getAllProjects } from "../services/projectService";
import type { AiInsight } from "../types/aiInsightTypes";
import type { Project } from "../types/projectTaskTypes";

const AiInsightPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [insight, setInsight] = useState<AiInsight | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [generatingInsight, setGeneratingInsight] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoadingProjects(true);
      const response = await getAllProjects();
      setProjects(response);
    } catch {
      setError("Unable to load projects.");
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleGenerateInsight = async () => {
    if (!selectedProjectId) {
      setError("Please select a project.");
      return;
    }

    try {
      setGeneratingInsight(true);
      setError("");
      setInsight(null);

      const response = await generateAiInsight({
        projectId: Number(selectedProjectId),
      });

      setInsight(response);
    } catch {
      setError("Unable to generate the project insight.");
    } finally {
      setGeneratingInsight(false);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status?.toUpperCase()) {
      case "GREEN":
        return { bgColor: "#f0fdf4", borderColor: "#bbf7d0", textColor: "#15803d", label: "HEALTHY (GREEN)" };
      case "YELLOW":
        return { bgColor: "#fefce8", borderColor: "#fef08a", textColor: "#a16207", label: "WARNING (YELLOW)" };
      case "RED":
        return { bgColor: "#fef2f2", borderColor: "#fecaca", textColor: "#b91c1c", label: "CRITICAL (RED)" };
      default:
        return { bgColor: "#f8fafc", borderColor: "#e2e8f0", textColor: "#475569", label: status || "N/A" };
    }
  };

  const statusConfig = insight ? getStatusConfig(insight.healthStatus) : null;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 2, sm: 4 },
        backgroundColor: "#F8F9FA",
      }}
    >
      <Box sx={{ maxWidth: 1100, mx: "auto", pb: 4 }}>
        {/* Page Title */}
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
            AI Project Insights
          </Typography>
          <Typography color="#6B7280" variant="body1" sx={{ mt: 0.5 }}>
            Generate clear explanations and actionable recommendations using Gemini AI over deterministic metrics.
          </Typography>
        </Box>

        {/* Error Banner */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Selection Card */}
        <Card
          elevation={0}
          sx={{
            borderRadius: "20px",
            border: "1px solid #E5E7EB",
            backgroundColor: "#FFFFFF",
            boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
            mb: 4,
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              variant="subtitle2"
              fontWeight={700}
              color="text.secondary"
              sx={{ mb: 2, textTransform: "uppercase", letterSpacing: "0.5px", color: "#6B7280" }}
            >
              Select Project
            </Typography>

            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 8 }}>
                <FormControl fullWidth disabled={loadingProjects}>
                  <InputLabel id="project-select-label">Project</InputLabel>
                  <Select
                    labelId="project-select-label"
                    value={selectedProjectId}
                    label="Project"
                    onChange={(event) => {
                      setSelectedProjectId(event.target.value);
                      setInsight(null);
                      setError("");
                    }}
                    sx={{
                      borderRadius: 2.5,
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
                    generatingInsight ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <AutoAwesomeOutlined />
                    )
                  }
                  disabled={generatingInsight || !selectedProjectId}
                  onClick={handleGenerateInsight}
                  sx={{
                    height: 56,
                    borderRadius: 2.5,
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
                  {generatingInsight ? "Generating..." : "Generate Insight"}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Loading State */}
        {generatingInsight && (
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 8 }}>
            <CircularProgress size={36} sx={{ color: "#0F2922", mb: 2 }} />
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Analyzing calculated metrics with AI engine...
            </Typography>
          </Box>
        )}

        {/* Main Content Grid */}
        {!generatingInsight && insight && statusConfig && (
          <Grid container spacing={3}>
            {/* Top Row Metrics */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: "20px",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
                  backgroundColor: "#FFFFFF",
                }}
              >
                <CardContent sx={{ p: 3, display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: "0.5px", color: "#6B7280" }}>
                    Health Score
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, my: 1.5 }}>
                    <Typography variant="h2" fontWeight={900} sx={{ letterSpacing: "-1.5px", color: "#0F2922" }}>
                      {insight.healthScore}
                    </Typography>
                    <Typography variant="h6" color="#6B7280" fontWeight={600}>
                      / 100
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="#9CA3AF">
                    Calculated score base
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: "20px",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
                  backgroundColor: "#FFFFFF",
                }}
              >
                <CardContent sx={{ p: 3, display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <HealthAndSafetyOutlined sx={{ fontSize: 20, color: "#6B7280" }} />
                    <Typography variant="subtitle2" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: "0.5px", color: "#6B7280" }}>
                      Health Status
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      mt: 2,
                      px: 2,
                      py: 1,
                      borderRadius: "12px",
                      backgroundColor: statusConfig.bgColor,
                      border: `1px solid ${statusConfig.borderColor}`,
                      width: "fit-content",
                    }}
                  >
                    <Typography fontWeight={800} variant="body1" sx={{ color: statusConfig.textColor }}>
                      {statusConfig.label}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="#9CA3AF" sx={{ mt: 2 }}>
                    Evaluated health level
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: "20px",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
                  backgroundColor: "#FFFFFF",
                }}
              >
                <CardContent sx={{ p: 3, display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <StorageOutlined sx={{ fontSize: 20, color: "#6B7280" }} />
                    <Typography variant="subtitle2" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: "0.5px", color: "#6B7280" }}>
                      Insight Source
                    </Typography>
                  </Box>
                  <Box sx={{ mt: 2 }}>
                    <Chip
                      label={insight.fallbackUsed ? "Java Rules Engine" : "Gemini AI API"}
                      variant="outlined"
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        borderRadius: "10px",
                        borderColor: insight.fallbackUsed ? "#fde047" : "#e5e7eb",
                        backgroundColor: insight.fallbackUsed ? "#fefce8" : "#f8fafc",
                        color: insight.fallbackUsed ? "#854d0e" : "#374151",
                      }}
                    />
                  </Box>
                  <Typography variant="caption" color="#9CA3AF" sx={{ mt: 2 }}>
                    {insight.fallbackUsed ? "Deterministic fallback execution" : "Live LLM response generation"}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Explanation & Action Cards */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: "20px",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
                  backgroundColor: "#FFFFFF",
                }}
              >
                <CardContent sx={{ p: 3.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                    <PsychologyOutlined sx={{ color: "#2563EB", fontSize: 24 }} />
                    <Typography fontWeight={800} variant="h6" sx={{ letterSpacing: "-0.3px", color: "#0F2922" }}>
                      Project Explanation
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="#4B5563" sx={{ lineHeight: 1.7, fontSize: "0.95rem" }}>
                    {insight.explanation}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: "20px",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
                  backgroundColor: "#FFFFFF",
                }}
              >
                <CardContent sx={{ p: 3.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                    <LightbulbOutlined sx={{ color: "#D97706", fontSize: 24 }} />
                    <Typography fontWeight={800} variant="h6" sx={{ letterSpacing: "-0.3px", color: "#0F2922" }}>
                      Recommended Action
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="#4B5563" sx={{ lineHeight: 1.7, fontSize: "0.95rem" }}>
                    {insight.recommendation}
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

export default AiInsightPage;
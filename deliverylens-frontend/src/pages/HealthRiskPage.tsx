import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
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
} from "@mui/icons-material";
import {
  useEffect,
  useState,
} from "react";

import {
  calculateHealth,
  getLatestHealth,
} from "../services/healthRiskService";
import {
  getAllProjects,
} from "../services/projectService";
import type {
  HealthRisk,
} from "../types/healthRiskTypes";
import type {
  Project,
} from "../types/projectTaskTypes";

const HealthRiskPage = () => {
  const [projects, setProjects] =
    useState<Project[]>([]);

  const [selectedProjectId, setSelectedProjectId] =
    useState("");

  const [healthData, setHealthData] =
    useState<HealthRisk | null>(null);

  const [loadingProjects, setLoadingProjects] =
    useState(true);

  const [loadingHealth, setLoadingHealth] =
    useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoadingProjects(true);

      const response =
        await getAllProjects();

      setProjects(response);
    } catch {
      setError(
        "Unable to load projects."
      );
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleProjectChange = async (
    projectId: string
  ) => {
    setSelectedProjectId(projectId);
    setHealthData(null);
    setError("");

    if (!projectId) {
      return;
    }

    try {
      setLoadingHealth(true);

      const response =
        await getLatestHealth(
          Number(projectId)
        );

      setHealthData(response);
    } catch {
      setHealthData(null);
    } finally {
      setLoadingHealth(false);
    }
  };

  const handleCalculateHealth = async () => {
    if (!selectedProjectId) {
      setError(
        "Please select a project."
      );

      return;
    }

    try {
      setLoadingHealth(true);
      setError("");

      const response =
        await calculateHealth(
          Number(selectedProjectId)
        );

      setHealthData(response);
    } catch {
      setError(
        "Unable to calculate project health."
      );
    } finally {
      setLoadingHealth(false);
    }
  };

  const getStatusColor = (
    status: string
  ) => {
    if (status === "GREEN") {
      return "success";
    }

    if (status === "YELLOW") {
      return "warning";
    }

    return "error";
  };

  return (
    <Box>
      <Box
        sx={{
          mb: 4,
        }}
      >
        <Typography
          variant="h4"
          fontWeight={800}
        >
          Project Health & Risk
        </Typography>

        <Typography
          color="text.secondary"
          sx={{
            mt: 1,
          }}
        >
          Calculate and review the current
          health status of your projects.
        </Typography>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
          }}
        >
          {error}
        </Alert>
      )}

      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          border:
            "1px solid #E6EAF0",
          mb: 3,
        }}
      >
        <CardContent
          sx={{
            p: 3,
          }}
        >
          <Typography
            fontWeight={800}
            sx={{
              mb: 2,
            }}
          >
            Select Project
          </Typography>

          <Grid
            container
            spacing={2}
            alignItems="center"
          >
            <Grid
              size={{
                xs: 12,
                md: 8,
              }}
            >
              <FormControl
                fullWidth
                disabled={
                  loadingProjects
                }
              >
                <InputLabel>
                  Project
                </InputLabel>

                <Select
                  value={
                    selectedProjectId
                  }
                  label="Project"
                  onChange={(event) =>
                    handleProjectChange(
                      event.target.value
                    )
                  }
                >
                  {projects.map(
                    (project) => (
                      <MenuItem
                        key={
                          project.id
                        }
                        value={
                          project.id
                        }
                      >
                        {
                          project.projectName
                        }
                      </MenuItem>
                    )
                  )}
                </Select>
              </FormControl>
            </Grid>

            <Grid
              size={{
                xs: 12,
                md: 4,
              }}
            >
              <Button
                fullWidth
                variant="contained"
                startIcon={
                  loadingHealth
                    ? (
                      <CircularProgress
                        size={18}
                        color="inherit"
                      />
                    )
                    : (
                      <RefreshRounded />
                    )
                }
                disabled={
                  loadingHealth ||
                  !selectedProjectId
                }
                onClick={
                  handleCalculateHealth
                }
                sx={{
                  height: 56,
                  borderRadius: 2,
                }}
              >
                Calculate Health
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {loadingHealth && (
        <Box
          sx={{
            display: "flex",
            justifyContent:
              "center",
            py: 6,
          }}
        >
          <CircularProgress />
        </Box>
      )}

      {!loadingHealth &&
        healthData && (
          <Grid
            container
            spacing={3}
          >
            <Grid
              size={{
                xs: 12,
                md: 6,
              }}
            >
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: 4,
                  border:
                    "1px solid #E6EAF0",
                }}
              >
                <CardContent
                  sx={{
                    p: 4,
                  }}
                >
                  <Box
                    sx={{
                      display:
                        "flex",
                      alignItems:
                        "center",
                      gap: 1,
                      mb: 3,
                    }}
                  >
                    <FavoriteRounded
                      color="primary"
                    />

                    <Typography
                      fontWeight={
                        800
                      }
                    >
                      Health Score
                    </Typography>
                  </Box>

                  <Typography
                    variant="h2"
                    fontWeight={
                      900
                    }
                  >
                    {
                      healthData.healthScore
                    }
                  </Typography>

                  <Typography
                    color="text.secondary"
                  >
                    out of 100
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid
              size={{
                xs: 12,
                md: 6,
              }}
            >
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: 4,
                  border:
                    "1px solid #E6EAF0",
                }}
              >
                <CardContent
                  sx={{
                    p: 4,
                  }}
                >
                  <Typography
                    fontWeight={
                      800
                    }
                    sx={{
                      mb: 3,
                    }}
                  >
                    Current Health
                    Status
                  </Typography>

                  <Chip
                    label={
                      healthData.healthStatus
                    }
                    color={
                      getStatusColor(
                        healthData.healthStatus
                      )
                    }
                    sx={{
                      fontWeight:
                        800,
                      fontSize:
                        18,
                      px: 2,
                      py: 3,
                    }}
                  />

                  <Typography
                    color="text.secondary"
                    sx={{
                      mt: 3,
                    }}
                  >
                    This status is
                    calculated using
                    deterministic
                    Java business
                    rules.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
    </Box>
  );
};

export default HealthRiskPage;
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
  AutoAwesomeOutlined,
  LightbulbOutlined,
  PsychologyOutlined,
} from "@mui/icons-material";
import {
  useEffect,
  useState,
} from "react";

import {
  generateAiInsight,
} from "../services/aiInsightService";
import {
  getAllProjects,
} from "../services/projectService";
import type {
  AiInsight,
} from "../types/aiInsightTypes";
import type {
  Project,
} from "../types/projectTaskTypes";

const AiInsightPage = () => {
  const [projects, setProjects] =
    useState<Project[]>([]);

  const [selectedProjectId, setSelectedProjectId] =
    useState("");

  const [insight, setInsight] =
    useState<AiInsight | null>(null);

  const [loadingProjects, setLoadingProjects] =
    useState(true);

  const [generatingInsight, setGeneratingInsight] =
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

  const handleGenerateInsight =
    async () => {
      if (!selectedProjectId) {
        setError(
          "Please select a project."
        );

        return;
      }

      try {
        setGeneratingInsight(true);
        setError("");
        setInsight(null);

        const response =
          await generateAiInsight({
            projectId:
              Number(
                selectedProjectId
              ),
          });

        setInsight(response);
      } catch {
        setError(
          "Unable to generate the project insight."
        );
      } finally {
        setGeneratingInsight(false);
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
          AI Project Insights
        </Typography>

        <Typography
          color="text.secondary"
          sx={{
            mt: 1,
          }}
        >
          Generate a clear explanation
          and practical recommendations
          from the calculated project
          health data.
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
                  onChange={(event) => {
                    setSelectedProjectId(
                      event.target.value
                    );

                    setInsight(null);
                    setError("");
                  }}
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
                  generatingInsight
                    ? (
                      <CircularProgress
                        size={18}
                        color="inherit"
                      />
                    )
                    : (
                      <AutoAwesomeOutlined />
                    )
                }
                disabled={
                  generatingInsight ||
                  !selectedProjectId
                }
                onClick={
                  handleGenerateInsight
                }
                sx={{
                  height: 56,
                  borderRadius: 2,
                }}
              >
                Generate Insight
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {generatingInsight && (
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

      {!generatingInsight &&
        insight && (
          <Grid
            container
            spacing={3}
          >
            <Grid
              size={{
                xs: 12,
                md: 4,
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
                    color="text.secondary"
                    fontWeight={700}
                  >
                    Health Score
                  </Typography>

                  <Typography
                    variant="h2"
                    fontWeight={900}
                    sx={{
                      mt: 1,
                    }}
                  >
                    {
                      insight.healthScore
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
                md: 4,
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
                    color="text.secondary"
                    fontWeight={700}
                    sx={{
                      mb: 2,
                    }}
                  >
                    Health Status
                  </Typography>

                  <Chip
                    label={
                      insight.healthStatus
                    }
                    color={
                      getStatusColor(
                        insight.healthStatus
                      )
                    }
                    sx={{
                      fontWeight: 800,
                      fontSize: 16,
                      px: 1.5,
                      py: 2.5,
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid
              size={{
                xs: 12,
                md: 4,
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
                    color="text.secondary"
                    fontWeight={700}
                    sx={{
                      mb: 2,
                    }}
                  >
                    Insight Source
                  </Typography>

                  <Chip
                    label={
                      insight.fallbackUsed
                        ? "Java Fallback"
                        : "Gemini AI"
                    }
                    color={
                      insight.fallbackUsed
                        ? "warning"
                        : "primary"
                    }
                    sx={{
                      fontWeight: 800,
                      fontSize: 15,
                      px: 1.5,
                      py: 2.5,
                    }}
                  />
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
                  <Box
                    sx={{
                      display:
                        "flex",
                      alignItems:
                        "center",
                      gap: 1,
                      mb: 2,
                    }}
                  >
                    <PsychologyOutlined
                      color="primary"
                    />

                    <Typography
                      fontWeight={800}
                    >
                      Project Explanation
                    </Typography>
                  </Box>

                  <Typography
                    color="text.secondary"
                    sx={{
                      lineHeight: 1.8,
                    }}
                  >
                    {
                      insight.explanation
                    }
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
                  <Box
                    sx={{
                      display:
                        "flex",
                      alignItems:
                        "center",
                      gap: 1,
                      mb: 2,
                    }}
                  >
                    <LightbulbOutlined
                      color="primary"
                    />

                    <Typography
                      fontWeight={800}
                    >
                      Recommended Action
                    </Typography>
                  </Box>

                  <Typography
                    color="text.secondary"
                    sx={{
                      lineHeight: 1.8,
                    }}
                  >
                    {
                      insight.recommendation
                    }
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
    </Box>
  );
};

export default AiInsightPage;
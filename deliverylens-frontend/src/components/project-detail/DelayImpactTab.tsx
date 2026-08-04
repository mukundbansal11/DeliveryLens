import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  PlayArrowRounded,
  WarningAmberRounded,
} from "@mui/icons-material";

import type {
  AnalyzeDelayImpactRequest,
  DelayImpact,
} from "../../types/impactAnalysisTypes";

import type { Task } from "../../types/projectTaskTypes";

import {
  analyzeDelayImpact,
  getDelayImpactsByProjectId,
} from "../../services/delayImpactService";

import { getTasksByProjectId } from "../../services/taskService";
import { extractErrorMessage } from "../../api/apiError";
import { getLoggedInUser } from "../../utils/roleUtils";

interface Props {
  projectId: number;
}

const DelayImpactTab = ({ projectId }: Props) => {
  const [history, setHistory] = useState<DelayImpact[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [selectedTaskId, setSelectedTaskId] =
    useState<number | "">("");

  const [delayDays, setDelayDays] =
    useState<number | "">("");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const user = getLoggedInUser();

  const userId =
    typeof user?.id === "number"
      ? user.id
      : 0;

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const [historyData, tasksData] =
        await Promise.all([
          getDelayImpactsByProjectId(projectId),
          getTasksByProjectId(projectId),
        ]);

      setHistory(
        historyData.sort(
          (a, b) =>
            new Date(
              b.analyzedAt
            ).getTime() -
            new Date(
              a.analyzedAt
            ).getTime()
        )
      );

      setTasks(tasksData);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not load delay impact history."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // eslint-disable-next-line
    // react-hooks/exhaustive-deps
  }, [projectId]);

  const openDialog = () => {
    setSelectedTaskId("");
    setDelayDays("");
    setFormError("");
    setDialogOpen(true);
  };

  const handleAnalyze = async () => {
    setFormError("");

    if (!selectedTaskId || !delayDays) {
      setFormError(
        "Please select a task and enter the delay days."
      );
      return;
    }

    if (!userId) {
      setFormError(
        "Logged-in user information is unavailable."
      );
      return;
    }

    setSaving(true);

    const requestDto: AnalyzeDelayImpactRequest = {
      projectId,
      delayedTaskId: Number(
        selectedTaskId
      ),
      delayDays: Number(
        delayDays
      ),
      analyzedByUserId: userId,
    };

    try {
      await analyzeDelayImpact(
        requestDto
      );

      setDialogOpen(false);

      loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(
          error,
          "Could not analyze the delay impact."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const taskNameById = (
    taskId: number
  ) =>
    tasks.find(
      (task) =>
        task.id === taskId
    )?.taskName ??
    `Task #${taskId}`;

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Typography
          variant="h6"
          fontWeight={800}
        >
          Delay Impact Analysis
        </Typography>

        <Button
          variant="contained"
          size="small"
          startIcon={
            <PlayArrowRounded />
          }
          onClick={openDialog}
          disabled={
            tasks.length === 0
          }
        >
          Analyze a Delay
        </Button>
      </Stack>

      {errorMessage && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
        >
          {errorMessage}
        </Alert>
      )}

      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent:
              "center",
            py: 4,
          }}
        >
          <CircularProgress
            size={28}
          />
        </Box>
      ) : history.length === 0 ? (
        <Typography
          color="text.secondary"
          sx={{ py: 3 }}
        >
          No delay impact analysis
          has been run yet for this
          project.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {history.map(
            (impact) => (
              <Card
                key={impact.id}
                elevation={0}
                sx={{
                  border:
                    "1px solid #E6EAF0",
                  borderRadius: 3,

                  ...(impact.highImpact
                    ? {
                        borderColor:
                          "#FCA5A5",

                        backgroundColor:
                          "rgba(239, 68, 68, 0.04)",
                      }
                    : {}),
                }}
              >
                <CardContent>
                  <Stack
                    direction={{
                      xs: "column",
                      sm: "row",
                    }}
                    justifyContent="space-between"
                    alignItems={{
                      sm: "flex-start",
                    }}
                    spacing={1}
                    sx={{
                      mb: 1.5,
                    }}
                  >
                    <Box>
                      <Typography
                        fontWeight={700}
                      >
                        {
                          taskNameById(
                            impact.delayedTaskId
                          )
                        }{" "}
                        delayed by{" "}
                        {
                          impact.delayDays
                        }{" "}
                        day
                        {
                          impact.delayDays ===
                          1
                            ? ""
                            : "s"
                        }
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Analyzed{" "}
                        {
                          new Date(
                            impact.analyzedAt
                          ).toLocaleString()
                        }
                      </Typography>
                    </Box>

                    <Stack
                      direction="row"
                      spacing={1}
                    >
                      {impact.highImpact && (
                        <Chip
                          size="small"
                          icon={
                            <WarningAmberRounded />
                          }
                          label="High impact"
                          color="error"
                        />
                      )}

                      {impact.criticalPathAffected && (
                        <Chip
                          size="small"
                          label="Critical path affected"
                          color="warning"
                        />
                      )}
                    </Stack>
                  </Stack>

                  <Typography
                    sx={{
                      mb: 1.5,
                    }}
                  >
                    {
                      impact.impactSummary
                    }
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={3}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      Schedule impact:{" "}
                      <strong>
                        {
                          impact.estimatedScheduleImpactDays
                        }{" "}
                        day
                        {
                          impact.estimatedScheduleImpactDays ===
                          1
                            ? ""
                            : "s"
                        }
                      </strong>
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      Affected tasks:{" "}
                      <strong>
                        {
                          impact
                            .affectedTaskIds
                            .length
                        }
                      </strong>
                    </Typography>
                  </Stack>

                  {impact
                    .affectedTaskIds
                    .length > 0 && (
                    <Stack
                      direction="row"
                      spacing={1}
                      flexWrap="wrap"
                      sx={{
                        mt: 1.5,
                      }}
                    >
                      {impact
                        .affectedTaskIds
                        .map(
                          (
                            taskId
                          ) => (
                            <Chip
                              key={
                                taskId
                              }
                              size="small"
                              label={
                                taskNameById(
                                  taskId
                                )
                              }
                            />
                          )
                        )}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            )
          )}
        </Stack>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() =>
          setDialogOpen(false)
        }
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          fontWeight={800}
        >
          Analyze Delay Impact
        </DialogTitle>

        <DialogContent>
          <Stack
            spacing={2.5}
            sx={{ mt: 1 }}
          >
            {formError && (
              <Alert severity="error">
                {formError}
              </Alert>
            )}

            <TextField
              select
              label="Delayed task"
              value={
                selectedTaskId
              }
              onChange={(
                event
              ) =>
                setSelectedTaskId(
                  Number(
                    event.target
                      .value
                  )
                )
              }
              required
            >
              {tasks.map(
                (task) => (
                  <MenuItem
                    key={
                      task.id
                    }
                    value={
                      task.id
                    }
                  >
                    {
                      task.taskName
                    }
                  </MenuItem>
                )
              )}
            </TextField>

            <TextField
              label="Delay (days)"
              type="number"
              inputProps={{
                min: 1,
              }}
              value={
                delayDays
              }
              onChange={(
                event
              ) =>
                setDelayDays(
                  Number(
                    event.target
                      .value
                  )
                )
              }
              required
            />
          </Stack>
        </DialogContent>

        <DialogActions
          sx={{
            p: 3,
            pt: 1,
          }}
        >
          <Button
            onClick={() =>
              setDialogOpen(
                false
              )
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={
              handleAnalyze
            }
            disabled={
              saving
            }
          >
            {saving
              ? "Analyzing..."
              : "Run Analysis"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DelayImpactTab;
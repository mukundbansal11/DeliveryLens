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
  Grid,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  PlayArrowRounded,
  WarningAmberRounded,
  InfoOutlined,
  ScheduleRounded,
  AssignmentTurnedInRounded,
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
  const [selectedTaskId, setSelectedTaskId] = useState<number | "">("");
  const [delayDays, setDelayDays] = useState<number | "">("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const user = getLoggedInUser();
  const userId = typeof user?.id === "number" ? user.id : 0;

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const [historyData, tasksData] = await Promise.all([
        getDelayImpactsByProjectId(projectId),
        getTasksByProjectId(projectId),
      ]);

      setHistory(
        historyData.sort(
          (a, b) =>
            new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
        )
      );
      setTasks(tasksData);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(error, "Could not load delay impact history.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line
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
      setFormError("Please select a task and enter the delay days.");
      return;
    }

    if (!userId) {
      setFormError("Logged-in user information is unavailable.");
      return;
    }

    setSaving(true);

    const requestDto: AnalyzeDelayImpactRequest = {
      projectId,
      delayedTaskId: Number(selectedTaskId),
      delayDays: Number(delayDays),
      analyzedByUserId: userId,
    };

    try {
      await analyzeDelayImpact(requestDto);
      setDialogOpen(false);
      loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(error, "Could not analyze the delay impact.")
      );
    } finally {
      setSaving(false);
    }
  };

  const taskNameById = (taskId: number) =>
    tasks.find((task) => task.id === taskId)?.taskName ?? `Task #${taskId}`;

  const taskById = (taskId: number) =>
    tasks.find((task) => task.id === taskId);

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h6" fontWeight={800} color="#0F2922">
            Delay Impact Analysis
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Simulate schedule delays to understand downstream task and critical path impacts.
          </Typography>
        </Box>

        <Button
          variant="contained"
          size="small"
          startIcon={<PlayArrowRounded />}
          onClick={openDialog}
          disabled={tasks.length === 0}
          sx={{ fontWeight: 700 }}
        >
          Analyze a Delay
        </Button>
      </Stack>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {errorMessage}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : history.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 3 }}>
          No delay impact analysis has been run yet for this project.
        </Typography>
      ) : (
        <Stack spacing={3}>
          {history.map((impact) => {
            const delayedTaskObj = taskById(impact.delayedTaskId);
            const overallImpactLevel = impact.highImpact
              ? "HIGH"
              : impact.estimatedScheduleImpactDays > 3
              ? "MEDIUM"
              : "LOW";

            return (
              <Card
                key={impact.id}
                elevation={0}
                sx={{
                  border: "1px solid #E6EAF0",
                  borderRadius: 3,
                  p: 2.5,
                  backgroundColor: "#FFFFFF",
                  ...(impact.highImpact
                    ? {
                        borderColor: "#FCA5A5",
                        backgroundColor: "rgba(239, 68, 68, 0.02)",
                      }
                    : {}),
                }}
              >
                <CardContent sx={{ p: "0 !important" }}>
                  {/* Top Executive Summary Bar */}
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ sm: "center" }}
                    spacing={1.5}
                    sx={{ mb: 2, pb: 2, borderBottom: "1px solid #F0F2F5" }}
                  >
                    <Box>
                      <Typography variant="subtitle1" fontWeight={800} color="#0F2922">
                        DELAY IMPACT SUMMARY
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Analyzed {new Date(impact.analyzedAt).toLocaleString()}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        size="small"
                        label={`Overall Impact: ${overallImpactLevel}`}
                        color={
                          overallImpactLevel === "HIGH"
                            ? "error"
                            : overallImpactLevel === "MEDIUM"
                            ? "warning"
                            : "success"
                        }
                        sx={{ fontWeight: 800 }}
                      />
                      {impact.criticalPathAffected && (
                        <Chip
                          size="small"
                          label="Critical Path Affected: YES"
                          color="error"
                          variant="outlined"
                          sx={{ fontWeight: 700 }}
                        />
                      )}
                    </Stack>
                  </Stack>

                  {/* Summary KPI Grid */}
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Delayed Task
                      </Typography>
                      <Typography variant="body1" fontWeight={700} color="#0F2922">
                        {taskNameById(impact.delayedTaskId)}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Delay Duration
                      </Typography>
                      <Typography variant="body1" fontWeight={700} color="#DC2626">
                        +{impact.delayDays} day{impact.delayDays === 1 ? "" : "s"}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Affected Tasks
                      </Typography>
                      <Typography variant="body1" fontWeight={700} color="#0F2922">
                        {impact.affectedTaskIds.length} task{impact.affectedTaskIds.length === 1 ? "" : "s"}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Estimated Schedule Impact
                      </Typography>
                      <Typography variant="body1" fontWeight={700} color="#D97706">
                        +{impact.estimatedScheduleImpactDays} day{impact.estimatedScheduleImpactDays === 1 ? "" : "s"}
                      </Typography>
                    </Grid>
                  </Grid>

                  {/* Human Readable Summary Banner */}
                  <Alert
                    severity={impact.highImpact ? "warning" : "info"}
                    icon={<InfoOutlined />}
                    sx={{ mb: 2, borderRadius: 2 }}
                  >
                    <Typography variant="body2" fontWeight={500}>
                      This <strong>{impact.delayDays}-day delay</strong> on <em>{taskNameById(impact.delayedTaskId)}</em> is expected to affect <strong>{impact.affectedTaskIds.length} downstream task(s)</strong> and may extend the project schedule by approximately <strong>{impact.estimatedScheduleImpactDays} day(s)</strong>.
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                      * Rule-based estimate based on current project dependencies and task schedule data.
                    </Typography>
                  </Alert>

                  {/* Affected Tasks Breakdown */}
                  {impact.affectedTaskIds.length > 0 && (
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700} color="#0F2922" sx={{ mb: 1 }}>
                        What's Affected?
                      </Typography>
                      <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E6EAF0", borderRadius: 2 }}>
                        <Table size="small">
                          <TableHead>
                            <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                              <TableCell sx={{ fontWeight: 700 }}>Task Name</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Current Status</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Original Due Date</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Estimated Impact</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {impact.affectedTaskIds.map((taskId) => {
                              const affectedTask = taskById(taskId);
                              return (
                                <TableRow key={taskId} hover>
                                  <TableCell>
                                    <Typography fontWeight={700} color="#0F2922">
                                      {taskNameById(taskId)}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Chip
                                      size="small"
                                      label={affectedTask?.status || "PENDING"}
                                      color={affectedTask?.status === "COMPLETED" ? "success" : affectedTask?.status === "BLOCKED" ? "error" : "default"}
                                      variant="outlined"
                                    />
                                  </TableCell>
                                  <TableCell>{affectedTask?.dueDate || "—"}</TableCell>
                                  <TableCell>
                                    <Typography fontWeight={700} color="#DC2626">
                                      +{impact.estimatedScheduleImpactDays}d
                                    </Typography>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}

      {/* 3-Step Wizard Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { sx: { borderRadius: 3, p: 1 } } }}
      >
        <DialogTitle fontWeight={800} color="#0F2922">
          Run Delay Impact Simulation
        </DialogTitle>

        <DialogContent>
          {/* Step Indicator Header */}
          <Stack direction="row" spacing={1} sx={{ mb: 3, pt: 1 }} justifyContent="space-around">
            <Box textAlign="center">
              <Chip size="small" label="1. Select Task" color={selectedTaskId ? "primary" : "default"} sx={{ fontWeight: 700 }} />
            </Box>
            <Box textAlign="center">
              <Chip size="small" label="2. Enter Delay" color={delayDays ? "primary" : "default"} sx={{ fontWeight: 700 }} />
            </Box>
            <Box textAlign="center">
              <Chip size="small" label="3. Analyze Impact" color="default" sx={{ fontWeight: 700 }} />
            </Box>
          </Stack>

          <Stack spacing={2.5}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              select
              label="Step 1: Select Delayed Task"
              value={selectedTaskId}
              onChange={(event) => setSelectedTaskId(Number(event.target.value))}
              required
              fullWidth
            >
              {tasks.map((task) => (
                <MenuItem key={task.id} value={task.id}>
                  {task.taskName} ({task.status})
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Step 2: Enter Delay (days)"
              type="number"
              inputProps={{ min: 1 }}
              value={delayDays}
              onChange={(event) => setDelayDays(Number(event.target.value))}
              required
              fullWidth
              helperText="Specify the anticipated delay duration in calendar days"
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleAnalyze}
            disabled={saving}
            startIcon={<PlayArrowRounded />}
            sx={{ fontWeight: 700 }}
          >
            {saving ? "Analyzing..." : "Step 3: Analyze Impact"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DelayImpactTab;
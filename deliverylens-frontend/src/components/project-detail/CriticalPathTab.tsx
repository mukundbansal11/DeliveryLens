import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  RouteRounded,
  EventAvailableRounded,
  WarningRounded,
  CheckCircleRounded,
  ArrowForwardRounded,
} from "@mui/icons-material";
import type { CriticalPathResponse, Task } from "../../types/projectTaskTypes";
import { getCriticalPath } from "../../services/criticalPathService";
import { getTasksByProjectId } from "../../services/taskService";
import { extractErrorMessage } from "../../api/apiError";

interface Props {
  projectId: number;
}

const CriticalPathTab = ({ projectId }: Props) => {
  const [data, setData] = useState<CriticalPathResponse | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const [pathResult, tasksResult] = await Promise.all([
          getCriticalPath(projectId),
          getTasksByProjectId(projectId),
        ]);
        setData(pathResult);
        setTasks(tasksResult);
      } catch (error) {
        setErrorMessage(
          extractErrorMessage(error, "Could not calculate the critical path.")
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [projectId]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (errorMessage) {
    return <Alert severity="error">{errorMessage}</Alert>;
  }

  if (!data || data.taskSchedule.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ py: 3 }}>
        Add tasks (and dependencies, if any) to calculate the critical path.
      </Typography>
    );
  }

  const criticalTaskIds = data.criticalTaskIds || [];
  const criticalTasksList = tasks.filter((t) => criticalTaskIds.includes(t.id));
  
  const blockedCount = criticalTasksList.filter((t) => t.status === "BLOCKED").length;
  const today = new Date().toISOString().split("T")[0];
  const overdueCount = criticalTasksList.filter(
    (t) => t.dueDate && t.dueDate < today && t.status !== "COMPLETED"
  ).length;

  const isAtRisk = blockedCount > 0 || overdueCount > 0;
  const deliveryRisk = blockedCount > 0 ? "HIGH" : overdueCount > 0 ? "MEDIUM" : "LOW";

  const sortedSchedule = data.taskSchedule
    .slice()
    .sort((a, b) => a.earliestStartDay - b.earliestStartDay);

  const criticalSequence = sortedSchedule
    .filter((s) => s.critical)
    .map((s) => s.taskName);

  return (
    <Box>
      {/* Explanation Banner */}
      <Alert severity="info" icon={<RouteRounded />} sx={{ mb: 3, borderRadius: 2 }}>
        <Typography variant="body2" fontWeight={500}>
          <strong>Critical Path Guidance:</strong> Critical path tasks are activities that directly influence the planned project completion date. Delaying any critical task extends overall delivery.
        </Typography>
      </Alert>

      {/* Executive Summary KPI Header */}
      <Card elevation={0} sx={{ border: "1px solid #E6EAF0", borderRadius: 3, p: 2.5, mb: 3, backgroundColor: "#FFFFFF" }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} spacing={2}>
          <Stack direction="row" spacing={2} alignItems="center">
            {isAtRisk ? (
              <WarningRounded sx={{ fontSize: 36, color: "#DC2626" }} />
            ) : (
              <CheckCircleRounded sx={{ fontSize: 36, color: "#16A34A" }} />
            )}
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                Critical Path Status
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Typography variant="h6" fontWeight={800} color={isAtRisk ? "#DC2626" : "#16A34A"}>
                  {isAtRisk ? "AT RISK" : "ON TRACK"}
                </Typography>
                <Chip
                  size="small"
                  label={`Risk: ${deliveryRisk}`}
                  color={deliveryRisk === "HIGH" ? "error" : deliveryRisk === "MEDIUM" ? "warning" : "success"}
                  sx={{ fontWeight: 700 }}
                />
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5, fontWeight: 500 }}>
                {isAtRisk
                  ? "Delivery schedule is threatened due to blocked or overdue critical path activities."
                  : "All critical path tasks are progressing on schedule without active blockers or delays."}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={3} flexWrap="wrap">
            <Box>
              <Typography variant="caption" color="text.secondary">Critical Tasks</Typography>
              <Typography variant="h6" fontWeight={800} color="#0F2922">{criticalTaskIds.length}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">Blocked</Typography>
              <Typography variant="h6" fontWeight={800} color={blockedCount > 0 ? "#DC2626" : "#0F2922"}>{blockedCount}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">Overdue</Typography>
              <Typography variant="h6" fontWeight={800} color={overdueCount > 0 ? "#D97706" : "#0F2922"}>{overdueCount}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">Projected Finish</Typography>
              <Typography variant="h6" fontWeight={800} color="#0F2922">{data.projectedFinishDate ?? `${data.projectDurationDays} days`}</Typography>
            </Box>
          </Stack>
        </Stack>
      </Card>

      {/* Horizontal Sequence Flow */}
      {criticalSequence.length > 0 && (
        <Card elevation={0} sx={{ border: "1px solid #E6EAF0", borderRadius: 3, p: 2.5, mb: 3, backgroundColor: "#FAFBFD" }}>
          <Typography variant="subtitle2" fontWeight={700} color="#0F2922" sx={{ mb: 1.5 }}>
            How the Delivery Path Looks
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
            {criticalSequence.map((taskName, idx) => (
              <Stack key={idx} direction="row" alignItems="center" spacing={1}>
                <Chip
                  label={taskName}
                  color="error"
                  variant="outlined"
                  sx={{ fontWeight: 700, backgroundColor: "rgba(239, 68, 68, 0.04)" }}
                />
                {idx < criticalSequence.length - 1 && (
                  <ArrowForwardRounded sx={{ fontSize: 16, color: "#9CA3AF" }} />
                )}
              </Stack>
            ))}
          </Stack>
        </Card>
      )}

      {/* Detailed Tasks Schedule */}
      <Typography variant="h6" fontWeight={800} sx={{ mb: 2, color: "#0F2922" }}>
        Critical Path Task Schedule
      </Typography>

      <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E6EAF0", borderRadius: 3 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
              <TableCell sx={{ fontWeight: 700 }}>Task Name</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Duration</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Timeline (Days)</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Slack</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Critical Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedSchedule.map((task) => (
              <TableRow
                key={task.taskId}
                hover
                sx={task.critical ? { backgroundColor: "rgba(239, 68, 68, 0.04)" } : undefined}
              >
                <TableCell>
                  <Typography fontWeight={700} color="#0F2922">{task.taskName}</Typography>
                </TableCell>
                <TableCell>{task.durationDays} days</TableCell>
                <TableCell>Day {task.earliestStartDay} → Day {task.earliestFinishDay}</TableCell>
                <TableCell>{task.slackDays} days</TableCell>
                <TableCell>
                  {task.critical ? (
                    <Chip size="small" label="Critical Path" color="error" sx={{ fontWeight: 700 }} />
                  ) : (
                    <Chip size="small" label="Has Slack" color="default" variant="outlined" />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default CriticalPathTab;

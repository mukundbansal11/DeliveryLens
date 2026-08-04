import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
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
import { RouteRounded, EventAvailableRounded } from "@mui/icons-material";
import type { CriticalPathResponse } from "../../types/projectTaskTypes";
import { getCriticalPath } from "../../services/criticalPathService";
import { extractErrorMessage } from "../../api/apiError";

interface Props {
  projectId: number;
}

const CriticalPathTab = ({ projectId }: Props) => {
  const [data, setData] = useState<CriticalPathResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const result = await getCriticalPath(projectId);
        setData(result);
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
        Add tasks (and dependencies, if any) to see the critical path.
      </Typography>
    );
  }

  return (
    <Box>
      <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
        Critical Path
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card elevation={0} sx={{ border: "1px solid #E6EAF0", borderRadius: 3 }}>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <RouteRounded color="primary" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Project duration
                  </Typography>
                  <Typography variant="h5" fontWeight={800}>
                    {data.projectDurationDays} day
                    {data.projectDurationDays === 1 ? "" : "s"}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Card elevation={0} sx={{ border: "1px solid #E6EAF0", borderRadius: 3 }}>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <EventAvailableRounded color="secondary" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Projected finish date
                  </Typography>
                  <Typography variant="h5" fontWeight={800}>
                    {data.projectedFinishDate ?? "—"}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Tasks with zero slack (highlighted) sit on the critical path — delaying
        any one of them delays the whole project.
      </Typography>

      <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E6EAF0" }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Task</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Earliest start → finish</TableCell>
              <TableCell>Latest start → finish</TableCell>
              <TableCell>Slack</TableCell>
              <TableCell>Critical</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.taskSchedule
              .slice()
              .sort((a, b) => a.earliestStartDay - b.earliestStartDay)
              .map((task) => (
                <TableRow
                  key={task.taskId}
                  hover
                  sx={
                    task.critical
                      ? { backgroundColor: "rgba(239, 68, 68, 0.06)" }
                      : undefined
                  }
                >
                  <TableCell>
                    <Typography fontWeight={700}>{task.taskName}</Typography>
                  </TableCell>
                  <TableCell>{task.durationDays}d</TableCell>
                  <TableCell>
                    Day {task.earliestStartDay} → {task.earliestFinishDay}
                  </TableCell>
                  <TableCell>
                    Day {task.latestStartDay} → {task.latestFinishDay}
                  </TableCell>
                  <TableCell>{task.slackDays}d</TableCell>
                  <TableCell>
                    {task.critical ? (
                      <Chip size="small" label="Critical" color="error" />
                    ) : (
                      <Chip size="small" label="Has slack" color="default" />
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

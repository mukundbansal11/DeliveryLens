import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import { AddRounded, WarningAmberRounded } from "@mui/icons-material";
import type { Blocker, CreateBlockerRequest, Task } from "../../types/projectTaskTypes";
import {
  getBlockersByProjectId,
  raiseBlocker,
  resolveBlocker,
} from "../../services/blockerService";
import { getTasksByProjectId } from "../../services/taskService";
import { extractErrorMessage } from "../../api/apiError";
import { blockerStatusColor, priorityColor } from "./statusColors";

interface Props {
  projectId: number;
}

const emptyForm: CreateBlockerRequest = {
  description: "",
  severity: "MEDIUM",
  raisedByUserId: 0,
};

const BlockersTab = ({ projectId }: Props) => {
  const [blockers, setBlockers] = useState<Blocker[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | "">("");
  const [form, setForm] = useState<CreateBlockerRequest>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const [blockersData, tasksData] = await Promise.all([
        getBlockersByProjectId(projectId),
        getTasksByProjectId(projectId),
      ]);
      setBlockers(blockersData);
      setTasks(tasksData);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, "Could not load blockers."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const openCreateDialog = () => {
    setSelectedTaskId("");
    setForm(emptyForm);
    setFormError("");
    setDialogOpen(true);
  };

  const handleCreate = async () => {
    setFormError("");

    if (!selectedTaskId || !form.description || !form.raisedByUserId) {
      setFormError("Please fill in all required fields.");
      return;
    }

    setSaving(true);

    try {
      await raiseBlocker(Number(selectedTaskId), form);
      setDialogOpen(false);
      loadData();
    } catch (error) {
      setFormError(extractErrorMessage(error, "Could not raise the blocker."));
    } finally {
      setSaving(false);
    }
  };

  const handleResolve = async (blockerId: number) => {
    try {
      await resolveBlocker(blockerId);
      loadData();
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, "Could not resolve the blocker."));
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h6" fontWeight={800}>
          Blockers
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddRounded />}
          onClick={openCreateDialog}
          disabled={tasks.length === 0}
        >
          Raise Blocker
        </Button>
      </Stack>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : blockers.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 3 }}>
          No blockers raised for this project.
        </Typography>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E6EAF0" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Task</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Severity</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Age</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {blockers.map((blocker) => (
                <TableRow
                  key={blocker.id}
                  hover
                  sx={
                    blocker.aging
                      ? { backgroundColor: "rgba(239, 68, 68, 0.06)" }
                      : undefined
                  }
                >
                  <TableCell>{blocker.taskName}</TableCell>
                  <TableCell sx={{ maxWidth: 260 }}>
                    {blocker.description}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={blocker.severity}
                      color={priorityColor[blocker.severity]}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={blocker.status}
                      color={blockerStatusColor[blocker.status]}
                    />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      {blocker.aging && (
                        <WarningAmberRounded fontSize="small" color="error" />
                      )}
                      <Typography
                        variant="body2"
                        color={blocker.aging ? "error" : "text.secondary"}
                        fontWeight={blocker.aging ? 700 : 400}
                      >
                        {blocker.ageInDays}d
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    {blocker.status === "OPEN" && (
                      <Button size="small" onClick={() => handleResolve(blocker.id)}>
                        Resolve
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>Raise Blocker</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              select
              label="Task"
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(Number(e.target.value))}
            >
              {tasks.map((task) => (
                <MenuItem key={task.id} value={task.id}>
                  {task.taskName}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              multiline
              minRows={2}
              required
            />

            <TextField
              select
              label="Severity"
              value={form.severity}
              onChange={(e) =>
                setForm({
                  ...form,
                  severity: e.target.value as CreateBlockerRequest["severity"],
                })
              }
            >
              {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Raised by (user ID)"
              type="number"
              value={form.raisedByUserId || ""}
              onChange={(e) =>
                setForm({ ...form, raisedByUserId: Number(e.target.value) })
              }
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving}>
            {saving ? "Saving..." : "Raise Blocker"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BlockersTab;

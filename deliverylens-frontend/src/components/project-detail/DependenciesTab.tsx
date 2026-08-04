import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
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
import { AddRounded, ArrowForwardRounded, DeleteRounded } from "@mui/icons-material";
import type { Task, TaskDependency } from "../../types/projectTaskTypes";
import {
  createDependency,
  deleteDependency,
  getDependenciesByProjectId,
} from "../../services/dependencyService";
import { getTasksByProjectId } from "../../services/taskService";
import { extractErrorMessage } from "../../api/apiError";

interface Props {
  projectId: number;
}

const DependenciesTab = ({ projectId }: Props) => {
  const [dependencies, setDependencies] = useState<TaskDependency[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [sourceTaskId, setSourceTaskId] = useState<number | "">("");
  const [dependentTaskId, setDependentTaskId] = useState<number | "">("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const [dependenciesData, tasksData] = await Promise.all([
        getDependenciesByProjectId(projectId),
        getTasksByProjectId(projectId),
      ]);
      setDependencies(dependenciesData);
      setTasks(tasksData);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, "Could not load dependencies."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const openCreateDialog = () => {
    setSourceTaskId("");
    setDependentTaskId("");
    setFormError("");
    setDialogOpen(true);
  };

  const handleCreate = async () => {
    setFormError("");

    if (!sourceTaskId || !dependentTaskId) {
      setFormError("Select both tasks.");
      return;
    }

    if (sourceTaskId === dependentTaskId) {
      setFormError("A task cannot depend on itself.");
      return;
    }

    setSaving(true);

    try {
      await createDependency({
        sourceTaskId: Number(sourceTaskId),
        dependentTaskId: Number(dependentTaskId),
        dependencyType: "FINISH_TO_START",
      });
      setDialogOpen(false);
      loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(error, "Could not create this dependency.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dependencyId: number) => {
    if (!window.confirm("Remove this dependency?")) return;

    try {
      await deleteDependency(dependencyId);
      loadData();
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(error, "Could not remove the dependency.")
      );
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h6" fontWeight={800}>
          Task Dependencies
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddRounded />}
          onClick={openCreateDialog}
          disabled={tasks.length < 2}
        >
          New Dependency
        </Button>
      </Stack>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}

      {!loading && tasks.length < 2 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          You need at least two tasks in this project to create a dependency.
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : dependencies.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 3 }}>
          No dependencies defined yet.
        </Typography>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E6EAF0" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Comes before</TableCell>
                <TableCell />
                <TableCell>Depends on it</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dependencies.map((dependency) => (
                <TableRow key={dependency.id} hover>
                  <TableCell>
                    <Typography fontWeight={700}>
                      {dependency.sourceTaskName}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <ArrowForwardRounded fontSize="small" color="disabled" />
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={700}>
                      {dependency.dependentTaskName}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {dependency.dependencyType.replaceAll("_", " ")}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleDelete(dependency.id)}>
                      <DeleteRounded fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>New Dependency</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <Typography variant="body2" color="text.secondary">
              The dependent task can only start once the source task
              finishes (finish-to-start).
            </Typography>

            <TextField
              select
              label="Source task (must finish first)"
              value={sourceTaskId}
              onChange={(e) => setSourceTaskId(Number(e.target.value))}
            >
              {tasks.map((task) => (
                <MenuItem key={task.id} value={task.id}>
                  {task.taskName}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Dependent task (starts after)"
              value={dependentTaskId}
              onChange={(e) => setDependentTaskId(Number(e.target.value))}
            >
              {tasks.map((task) => (
                <MenuItem key={task.id} value={task.id}>
                  {task.taskName}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving}>
            {saving ? "Saving..." : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DependenciesTab;

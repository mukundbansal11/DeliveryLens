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

import {
  AddRounded,
  ArrowForwardRounded,
  DeleteRounded,
} from "@mui/icons-material";

import type {
  Task,
  TaskDependency,
} from "../../types/projectTaskTypes";

import {
  createDependency,
  deleteDependency,
  getDependenciesByProjectId,
} from "../../services/dependencyService";

import { getTasksByProjectId } from "../../services/taskService";
import { extractErrorMessage } from "../../api/apiError";
import { hasRole } from "../../utils/roleUtils";

interface Props {
  projectId: number;
}

const DependenciesTab = ({ projectId }: Props) => {
  const canManageDependencies = hasRole([
    "PROJECT_MANAGER",
    "TEAM_LEAD",
  ]);

  const [dependencies, setDependencies] = useState<
    TaskDependency[]
  >([]);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [sourceTaskId, setSourceTaskId] =
    useState<number | "">("");

  const [dependentTaskId, setDependentTaskId] =
    useState<number | "">("");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const [dependencyData, taskData] =
        await Promise.all([
          getDependenciesByProjectId(projectId),
          getTasksByProjectId(projectId),
        ]);

      setDependencies(dependencyData);
      setTasks(taskData);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not load dependencies."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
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
      setFormError(
        "A task cannot depend on itself."
      );
      return;
    }

    setSaving(true);

    try {
      await createDependency({
        sourceTaskId: Number(sourceTaskId),
        dependentTaskId: Number(
          dependentTaskId
        ),
        dependencyType: "FINISH_TO_START",
      });

      setDialogOpen(false);
      loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(
          error,
          "Could not create this dependency."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (
    dependencyId: number
  ) => {
    if (
      !window.confirm(
        "Remove this dependency?"
      )
    ) {
      return;
    }

    try {
      await deleteDependency(
        dependencyId
      );

      loadData();
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not remove the dependency."
        )
      );
    }
  };

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography
            variant="h6"
            fontWeight={800}
          >
            Task Dependencies
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            View task execution order
            and dependency relationships.
          </Typography>
        </Box>

        {canManageDependencies && (
          <Button
            variant="contained"
            size="small"
            startIcon={<AddRounded />}
            onClick={openCreateDialog}
            disabled={tasks.length < 2}
          >
            New Dependency
          </Button>
        )}
      </Stack>

      {errorMessage && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
        >
          {errorMessage}
        </Alert>
      )}

      {!loading &&
        canManageDependencies &&
        tasks.length < 2 && (
          <Alert
            severity="info"
            sx={{ mb: 2 }}
          >
            At least two tasks are required
            to create a dependency.
          </Alert>
        )}

      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            py: 4,
          }}
        >
          <CircularProgress size={28} />
        </Box>
      ) : dependencies.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: "center",
            border: "1px solid #E6EAF0",
          }}
        >
          <Typography
            fontWeight={700}
          >
            No dependencies defined
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            {canManageDependencies
              ? "Create task dependencies to define the project workflow."
              : "No task dependencies are available for this project."}
          </Typography>
        </Paper>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            border: "1px solid #E6EAF0",
          }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                  Comes before
                </TableCell>

                <TableCell />

                <TableCell>
                  Depends on it
                </TableCell>

                <TableCell>
                  Type
                </TableCell>

                {canManageDependencies && (
                  <TableCell align="right">
                    Actions
                  </TableCell>
                )}
              </TableRow>
            </TableHead>

            <TableBody>
              {dependencies.map(
                (dependency) => (
                  <TableRow
                    key={dependency.id}
                    hover
                  >
                    <TableCell>
                      <Typography
                        fontWeight={700}
                      >
                        {
                          dependency.sourceTaskName
                        }
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <ArrowForwardRounded
                        fontSize="small"
                        color="disabled"
                      />
                    </TableCell>

                    <TableCell>
                      <Typography
                        fontWeight={700}
                      >
                        {
                          dependency.dependentTaskName
                        }
                      </Typography>
                    </TableCell>

                    <TableCell>
                      {dependency.dependencyType.replaceAll(
                        "_",
                        " "
                      )}
                    </TableCell>

                    {canManageDependencies && (
                      <TableCell
                        align="right"
                      >
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() =>
                            handleDelete(
                              dependency.id
                            )
                          }
                        >
                          <DeleteRounded
                            fontSize="small"
                          />
                        </IconButton>
                      </TableCell>
                    )}
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() =>
          !saving &&
          setDialogOpen(false)
        }
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          fontWeight={800}
        >
          New Dependency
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

            <Typography
              variant="body2"
              color="text.secondary"
            >
              The dependent task starts
              after the source task is
              completed.
            </Typography>

            <TextField
              select
              fullWidth
              label="Source task"
              value={sourceTaskId}
              onChange={(event) =>
                setSourceTaskId(
                  Number(
                    event.target.value
                  )
                )
              }
            >
              {tasks.map((task) => (
                <MenuItem
                  key={task.id}
                  value={task.id}
                >
                  {task.taskName}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              label="Dependent task"
              value={dependentTaskId}
              onChange={(event) =>
                setDependentTaskId(
                  Number(
                    event.target.value
                  )
                )
              }
            >
              {tasks.map((task) => (
                <MenuItem
                  key={task.id}
                  value={task.id}
                >
                  {task.taskName}
                </MenuItem>
              ))}
            </TextField>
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
              setDialogOpen(false)
            }
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={saving}
          >
            {saving
              ? "Creating..."
              : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DependenciesTab;
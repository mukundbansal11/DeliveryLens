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
import {
  AddRounded,
  WarningAmberRounded,
} from "@mui/icons-material";

import type {
  Blocker,
  CreateBlockerRequest,
  Task,
} from "../../types/projectTaskTypes";

import {
  deleteBlocker,
  getBlockersByProjectId,
  raiseBlocker,
  resolveBlocker,
} from "../../services/blockerService";

import { getTasksByProjectId } from "../../services/taskService";
import { extractErrorMessage } from "../../api/apiError";

import {
  blockerStatusColor,
  priorityColor,
} from "./statusColors";

import {
  getLoggedInUser,
  getLoggedInUserRole,
} from "../../utils/roleUtils";

interface Props {
  projectId: number;
}

const BlockersTab = ({ projectId }: Props) => {
  const [blockers, setBlockers] = useState<Blocker[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] =
    useState<number | "">("");

  const [description, setDescription] = useState("");

  const [severity, setSeverity] =
    useState<CreateBlockerRequest["severity"]>("MEDIUM");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const user = getLoggedInUser();
  const role = getLoggedInUserRole();

  const userId =
    typeof user?.id === "number"
      ? user.id
      : 0;

  const canRaiseBlocker =
    role === "TEAM_MEMBER";

  const canManageBlockers =
    role === "TEAM_LEAD";

  const visibleTasks =
    role === "TEAM_MEMBER"
      ? tasks.filter(
          (task) =>
            task.assigneeId === userId
        )
      : tasks;

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const [blockersData, tasksData] =
        await Promise.all([
          getBlockersByProjectId(projectId),
          getTasksByProjectId(projectId),
        ]);

      setBlockers(blockersData);
      setTasks(tasksData);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not load blockers."
        )
      );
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
    setDescription("");
    setSeverity("MEDIUM");
    setFormError("");
    setDialogOpen(true);
  };

  const handleCreate = async () => {
    setFormError("");

    if (!selectedTaskId || !description.trim()) {
      setFormError(
        "Please select a task and enter a description."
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

    try {
      await raiseBlocker(
        Number(selectedTaskId),
        {
          description: description.trim(),
          severity,
          raisedByUserId: userId,
        }
      );

      setDialogOpen(false);
      await loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(
          error,
          "Could not raise the blocker."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResolve = async (
    blockerId: number
  ) => {
    if (
      !window.confirm(
        "Resolve this blocker?"
      )
    ) {
      return;
    }

    try {
      await resolveBlocker(blockerId);
      await loadData();
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not resolve the blocker."
        )
      );
    }
  };

  const handleDelete = async (
    blockerId: number
  ) => {
    if (
      !window.confirm(
        "Delete this resolved blocker?"
      )
    ) {
      return;
    }

    try {
      await deleteBlocker(blockerId);
      await loadData();
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not delete the blocker."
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
            Blockers
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            Track delivery issues affecting project work.
          </Typography>
        </Box>

        {canRaiseBlocker && (
          <Button
            variant="contained"
            size="small"
            startIcon={<AddRounded />}
            onClick={openCreateDialog}
            disabled={visibleTasks.length === 0}
          >
            Raise Blocker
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
        canRaiseBlocker &&
        visibleTasks.length === 0 && (
          <Alert
            severity="info"
            sx={{ mb: 2 }}
          >
            You do not have any assigned tasks in this project.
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
      ) : blockers.length === 0 ? (
        <Typography
          color="text.secondary"
          sx={{ py: 3 }}
        >
          No blockers raised for this project.
        </Typography>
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
                <TableCell>Task</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Severity</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Age</TableCell>
                <TableCell align="right">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {blockers.map((blocker) => (
                <TableRow
                  key={blocker.id}
                  hover
                  sx={
                    blocker.aging
                      ? {
                          backgroundColor:
                            "rgba(239, 68, 68, 0.06)",
                        }
                      : undefined
                  }
                >
                  <TableCell>
                    {blocker.taskName}
                  </TableCell>

                  <TableCell
                    sx={{
                      maxWidth: 260,
                    }}
                  >
                    {blocker.description}
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={blocker.severity}
                      color={
                        priorityColor[
                          blocker.severity
                        ]
                      }
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={blocker.status}
                      color={
                        blockerStatusColor[
                          blocker.status
                        ]
                      }
                    />
                  </TableCell>

                  <TableCell>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={0.5}
                    >
                      {blocker.aging && (
                        <WarningAmberRounded
                          fontSize="small"
                          color="error"
                        />
                      )}

                      <Typography
                        variant="body2"
                        color={
                          blocker.aging
                            ? "error"
                            : "text.secondary"
                        }
                        fontWeight={
                          blocker.aging
                            ? 700
                            : 400
                        }
                      >
                        {blocker.ageInDays}d
                      </Typography>
                    </Stack>
                  </TableCell>

                  <TableCell align="right">
                    {canManageBlockers &&
                      blocker.status === "OPEN" && (
                        <Button
                          size="small"
                          onClick={() =>
                            handleResolve(
                              blocker.id
                            )
                          }
                        >
                          Resolve
                        </Button>
                      )}

                    {canManageBlockers &&
                      blocker.status === "RESOLVED" && (
                        <Button
                          size="small"
                          color="error"
                          onClick={() =>
                            handleDelete(
                              blocker.id
                            )
                          }
                        >
                          Delete
                        </Button>
                      )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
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
          Raise Blocker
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
              fullWidth
              label="Assigned task"
              value={selectedTaskId}
              onChange={(event) =>
                setSelectedTaskId(
                  Number(
                    event.target.value
                  )
                )
              }
              required
            >
              {visibleTasks.map(
                (task) => (
                  <MenuItem
                    key={task.id}
                    value={task.id}
                  >
                    {task.taskName}
                  </MenuItem>
                )
              )}
            </TextField>

            <TextField
              fullWidth
              label="Description"
              value={description}
              onChange={(event) =>
                setDescription(
                  event.target.value
                )
              }
              multiline
              minRows={3}
              required
            />

            <TextField
              select
              fullWidth
              label="Severity"
              value={severity}
              onChange={(event) =>
                setSeverity(
                  event.target
                    .value as CreateBlockerRequest["severity"]
                )
              }
            >
              {[
                "LOW",
                "MEDIUM",
                "HIGH",
                "CRITICAL",
              ].map((option) => (
                <MenuItem
                  key={option}
                  value={option}
                >
                  {option}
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
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "Raise Blocker"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BlockersTab;
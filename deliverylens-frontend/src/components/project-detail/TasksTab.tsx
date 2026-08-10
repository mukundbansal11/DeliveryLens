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
  IconButton,
  LinearProgress,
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
  DeleteRounded,
  EditRounded,
} from "@mui/icons-material";

import type {
  Project,
  Task,
  TaskRequest,
} from "../../types/projectTaskTypes";

import {
  createTask,
  deleteTask,
  getTasksByProjectId,
  updateTask,
} from "../../services/taskService";
import { getProjectById } from "../../services/projectService";

import { extractErrorMessage } from "../../api/apiError";

import {
  priorityColor,
  taskStatusColor,
} from "./statusColors";

import {
  getLoggedInUser,
  getLoggedInUserRole,
} from "../../utils/roleUtils";

import type { User } from "../../types/userTypes";
import { getAllUsers } from "../../services/userService";

const buildEmptyForm = (
  projectId: number
): TaskRequest => ({
  taskName: "",
  description: "",
  projectId,
  assigneeId: 0,
  status: "TODO",
  priority: "MEDIUM",
  startDate: "",
  dueDate: "",
  progressPercentage: 0,
});

interface Props {
  projectId: number;
}

const TasksTab = ({
  projectId,
}: Props) => {
  const [tasks, setTasks] =
    useState<Task[]>([]);

  const [users, setUsers] = useState<User[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [
    editingTaskId,
    setEditingTaskId,
  ] = useState<number | null>(null);

  const [form, setForm] =
    useState<TaskRequest>(
      buildEmptyForm(projectId)
    );

  const [saving, setSaving] =
    useState(false);

  const [formError, setFormError] =
    useState("");

  const loggedInUser =
    getLoggedInUser();

  const userRole =
    getLoggedInUserRole();

  const loggedInUserId =
    loggedInUser?.id;

  const canManageTasks =
    userRole === "PROJECT_MANAGER" ||
    userRole === "TEAM_LEAD";

  const isTeamMember =
    userRole === "TEAM_MEMBER";

  const loadTasks = async () => {
  setLoading(true);
  setErrorMessage("");

  try {
    const [tasksData, usersData, projectData] = await Promise.all([
      getTasksByProjectId(projectId),
      getAllUsers(),
      getProjectById(projectId),
    ]);

    setTasks(tasksData);
    setUsers(usersData);
    setProject(projectData);
  } catch (error) {
    setErrorMessage(
      extractErrorMessage(
        error,
        "Could not load tasks or users."
      )
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    loadTasks();

    
  }, [projectId]);

  const openCreateDialog = () => {
    if (!canManageTasks) {
      return;
    }

    setEditingTaskId(null);

    setForm(
      buildEmptyForm(projectId)
    );

    setFormError("");

    setDialogOpen(true);
  };

  const openEditDialog = (
    task: Task
  ) => {
    const isAssignedToUser =
      task.assigneeId ===
      loggedInUserId;

    const canEditTask =
      canManageTasks ||
      (
        isTeamMember &&
        isAssignedToUser
      );

    if (!canEditTask) {
      setErrorMessage(
        "You are not authorized to update this task."
      );

      return;
    }

    setEditingTaskId(task.id);

    setForm({
      taskName:
        task.taskName,

      description:
        task.description ?? "",

      projectId:
        task.projectId,

      assigneeId:
        task.assigneeId,

      status:
        task.status,

      priority:
        task.priority,

      startDate:
        task.startDate ?? "",

      dueDate:
        task.dueDate,

      progressPercentage:
        task.progressPercentage,
    });

    setFormError("");

    setDialogOpen(true);
  };

  const handleSave = async () => {
    setFormError("");

    if (
      !form.taskName ||
      !form.assigneeId ||
      !form.dueDate
    ) {
      setFormError(
        "Please fill in all required fields."
      );

      return;
    }

    setSaving(true);

    try {
      if (editingTaskId) {
        await updateTask(
          editingTaskId,
          form
        );
      } else {
        await createTask(form);
      }

      setDialogOpen(false);

      loadTasks();
    } catch (error) {
      setFormError(
        extractErrorMessage(
          error,
          "Could not save the task."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (
    taskId: number
  ) => {
    if (!canManageTasks) {
      setErrorMessage(
        "You are not authorized to delete tasks."
      );

      return;
    }

    if (
      !window.confirm(
        "Delete this task?"
      )
    ) {
      return;
    }

    try {
      await deleteTask(taskId);

      loadTasks();
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not delete the task."
        )
      );
    }
  };

  const isCurrentUserTask = (
    task: Task
  ) => {
    return (
      task.assigneeId ===
      loggedInUserId
    );
  };

  const canEditTask = (
    task: Task
  ) => {
    return (
      canManageTasks ||
      (
        isTeamMember &&
        isCurrentUserTask(task)
      )
    );
  };

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{
          mb: 2,
        }}
      >
        <Box>
          <Typography
            variant="h6"
            fontWeight={800}
          >
            Tasks
          </Typography>

          {isTeamMember && (
            <Typography
              variant="body2"
              color="text.secondary"
            >
              You can update the status
              and progress of tasks
              assigned to you.
            </Typography>
          )}
        </Box>

        {canManageTasks && (
          <Button
            variant="contained"
            size="small"
            startIcon={
              <AddRounded />
            }
            onClick={
              openCreateDialog
            }
          >
            New Task
          </Button>
        )}
      </Stack>

      {errorMessage && (
        <Alert
          severity="error"
          sx={{
            mb: 2,
          }}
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
      ) : tasks.length === 0 ? (
        <Typography
          color="text.secondary"
          sx={{
            py: 3,
          }}
        >
          No tasks yet for this
          project.
        </Typography>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            border:
              "1px solid #E6EAF0",
          }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                  Task
                </TableCell>

                <TableCell>
                  Assignee
                </TableCell>

                <TableCell>
                  Status
                </TableCell>

                <TableCell>
                  Priority
                </TableCell>

                <TableCell>
                  Due date
                </TableCell>

                <TableCell
                  sx={{
                    width: 140,
                  }}
                >
                  Progress
                </TableCell>

                <TableCell
                  align="right"
                >
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {tasks.map(
                (task) => (
                  <TableRow
                    key={task.id}
                    hover
                  >
                    <TableCell>
                      <Typography
                        fontWeight={700}
                      >
                        {
                          task.taskName
                        }
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        #{task.id}
                      </Typography>
                    </TableCell>

                    <TableCell>
  {(() => {
    const assignee = users.find(
      (user) => user.id === task.assigneeId
    );

    return (
      <>
        <Typography fontWeight={600}>
          {assignee
            ? `${assignee.firstName} ${assignee.lastName}`
            : `User ${task.assigneeId}`}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
        >
          {assignee?.email ?? "User details unavailable"}
        </Typography>

        {isTeamMember &&
          isCurrentUserTask(task) && (
            <Typography
              variant="caption"
              display="block"
              color="primary"
              fontWeight={700}
            >
              Assigned to you
            </Typography>
          )}
      </>
    );
  })()}
</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={
                          task.status.replaceAll(
                            "_",
                            " "
                          )
                        }
                        color={
                          taskStatusColor[
                            task
                              .status
                          ]
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={
                          task.priority
                        }
                        color={
                          priorityColor[
                            task
                              .priority
                          ]
                        }
                      />
                    </TableCell>

                    <TableCell>
                      {
                        task.dueDate
                      }
                    </TableCell>

                    <TableCell>
                      <Stack
                        spacing={0.5}
                      >
                        <LinearProgress
                          variant="determinate"
                          value={
                            task.progressPercentage
                          }
                          sx={{
                            borderRadius: 5,
                            height: 6,
                          }}
                        />

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {
                            task.progressPercentage
                          }
                          %
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell
                      align="right"
                    >
                      {canEditTask(
                        task
                      ) && (
                        <IconButton
                          size="small"
                          onClick={() =>
                            openEditDialog(
                              task
                            )
                          }
                        >
                          <EditRounded
                            fontSize="small"
                          />
                        </IconButton>
                      )}

                      {canManageTasks && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() =>
                            handleDelete(
                              task.id
                            )
                          }
                        >
                          <DeleteRounded
                            fontSize="small"
                          />
                        </IconButton>
                      )}

                      {isTeamMember &&
                        !isCurrentUserTask(
                          task
                        ) && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            View only
                          </Typography>
                        )}
                    </TableCell>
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
          setDialogOpen(false)
        }
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          fontWeight={800}
        >
          {editingTaskId
            ? isTeamMember
              ? "Update My Task"
              : "Edit Task"
            : "New Task"}
        </DialogTitle>

        <DialogContent>
          <Stack
            spacing={2.5}
            sx={{
              mt: 1,
            }}
          >
            {formError && (
              <Alert
                severity="error"
              >
                {
                  formError
                }
              </Alert>
            )}

            <TextField
              label="Task name"
              value={
                form.taskName
              }
              disabled={
                isTeamMember
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  taskName:
                    e.target
                      .value,
                })
              }
              required
            />

            <TextField
              label="Description"
              value={
                form.description
              }
              disabled={
                isTeamMember
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  description:
                    e.target
                      .value,
                })
              }
              multiline
              minRows={2}
            />

            <TextField
  select
  fullWidth
  label="Assignee"
  value={form.assigneeId || ""}
  disabled={isTeamMember}
  onChange={(event) =>
    setForm({
      ...form,
      assigneeId: Number(event.target.value),
    })
  }
  required
>
  {users
    .filter((user) => {
      if (user.role !== "TEAM_MEMBER") return false;
      if (project?.teamMemberIds && project.teamMemberIds.length > 0) {
        return project.teamMemberIds.includes(user.id);
      }
      return true;
    })
    .map((user) => (
      <MenuItem
        key={user.id}
        value={user.id}
      >
        {user.firstName} {user.lastName} ({user.email})
      </MenuItem>
    ))}
</TextField>

            <Stack
              direction="row"
              spacing={2}
            >
              <TextField
                select
                fullWidth
                label="Status"
                value={
                  form.status
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    status:
                      e.target
                        .value as TaskRequest["status"],
                  })
                }
              >
                {[
                  "TODO",
                  "IN_PROGRESS",
                  "BLOCKED",
                  "COMPLETED",
                ].map(
                  (
                    option
                  ) => (
                    <MenuItem
                      key={
                        option
                      }
                      value={
                        option
                      }
                    >
                      {option.replaceAll(
                        "_",
                        " "
                      )}
                    </MenuItem>
                  )
                )}
              </TextField>

              <TextField
                select
                fullWidth
                label="Priority"
                value={
                  form.priority
                }
                disabled={
                  isTeamMember
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    priority:
                      e.target
                        .value as TaskRequest["priority"],
                  })
                }
              >
                {[
                  "LOW",
                  "MEDIUM",
                  "HIGH",
                  "CRITICAL",
                ].map(
                  (
                    option
                  ) => (
                    <MenuItem
                      key={
                        option
                      }
                      value={
                        option
                      }
                    >
                      {
                        option
                      }
                    </MenuItem>
                  )
                )}
              </TextField>
            </Stack>

            <Stack
              direction="row"
              spacing={2}
            >
              <TextField
                fullWidth
                label="Start date"
                type="date"
                slotProps={{
                  inputLabel: {
                    shrink:
                      true,
                  },
                }}
                value={
                  form.startDate
                }
                disabled={
                  isTeamMember
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    startDate:
                      e.target
                        .value,
                  })
                }
              />

              <TextField
                fullWidth
                label="Due date"
                type="date"
                slotProps={{
                  inputLabel: {
                    shrink:
                      true,
                  },
                }}
                value={
                  form.dueDate
                }
                disabled={
                  isTeamMember
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    dueDate:
                      e.target
                        .value,
                  })
                }
                required
              />
            </Stack>

            <TextField
              label="Progress (%)"
              type="number"
              inputProps={{
                min: 0,
                max: 100,
              }}
              value={
                form.progressPercentage ??
                0
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  progressPercentage:
                    Number(
                      e.target
                        .value
                    ),
                })
              }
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
              handleSave
            }
            disabled={
              saving
            }
          >
            {saving
              ? "Saving..."
              : isTeamMember
                ? "Update Task"
                : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TasksTab;
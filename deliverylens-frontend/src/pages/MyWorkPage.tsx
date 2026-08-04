import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  AssignmentOutlined,
  EditRounded,
} from "@mui/icons-material";

import type {
  Task,
  TaskRequest,
} from "../types/projectTaskTypes";

import {
  getTasksByAssigneeId,
  updateTask,
} from "../services/taskService";

import { extractErrorMessage } from "../api/apiError";

import {
  priorityColor,
  taskStatusColor,
} from "../components/project-detail/statusColors";

interface LoggedInUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
}

const MyWorkPage = () => {
  const storedUser = localStorage.getItem("user");

  const user: LoggedInUser | null = storedUser
    ? JSON.parse(storedUser)
    : null;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [status, setStatus] = useState<Task["status"]>("TODO");
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);

  const loadTasks = async () => {
    if (!user?.id) {
      setErrorMessage("Logged-in user information is unavailable.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const data = await getTasksByAssigneeId(user.id);
      setTasks(data);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(error, "Could not load your assigned tasks.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setStatus(task.status);
    setProgress(task.progressPercentage);
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
  };

  const handleSave = async (task: Task) => {
    setSaving(true);
    setErrorMessage("");

    const requestDto: TaskRequest = {
      taskName: task.taskName,
      description: task.description ?? "",
      projectId: task.projectId,
      assigneeId: task.assigneeId,
      status,
      priority: task.priority,
      startDate: task.startDate ?? "",
      dueDate: task.dueDate,
      progressPercentage: progress,
    };

    try {
      await updateTask(task.id, requestDto);
      setEditingTaskId(null);
      await loadTasks();
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(error, "Could not update the task.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: {
          xs: 2,
          sm: 4,
        },
        backgroundColor: "#F8F9FA",
      }}
    >
      <Box
        sx={{
          maxWidth: 1200,
          mx: "auto",
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
          sx={{
            mb: 4,
          }}
        >
          <AssignmentOutlined
            sx={{
              fontSize: 34,
              color: "#0F2922",
            }}
          />

          <Box>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                color: "#0F2922",
                fontFamily: "'Serif', 'Georgia', sans-serif",
                letterSpacing: "-0.5px",
              }}
            >
              My Work
            </Typography>

            <Typography color="#6B7280">
              View and update your assigned tasks.
            </Typography>
          </Box>
        </Stack>

        {errorMessage && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 2,
            }}
          >
            {errorMessage}
          </Alert>
        )}

        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              py: 8,
            }}
          >
            <CircularProgress sx={{ color: "#0F2922" }} />
          </Box>
        ) : tasks.length === 0 ? (
          <Card
            elevation={0}
            sx={{
              border: "1px solid #E5E7EB",
              backgroundColor: "#FFFFFF",
              borderRadius: "20px",
              boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
              p: 6,
            }}
          >
            <Stack alignItems="center" spacing={1.5}>
              <AssignmentOutlined
                sx={{
                  fontSize: 46,
                  color: "#9CA3AF",
                }}
              />

              <Typography fontWeight={700} sx={{ color: "#0F2922" }}>
                No assigned tasks
              </Typography>

              <Typography color="#6B7280">
                You do not have any tasks assigned to you.
              </Typography>
            </Stack>
          </Card>
        ) : (
          <Stack spacing={2.5}>
            {tasks.map((task) => {
              const isEditing = editingTaskId === task.id;

              return (
                <Card
                  key={task.id}
                  elevation={0}
                  sx={{
                    border: "1px solid #E5E7EB",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "20px",
                    boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
                    p: 3,
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      borderColor: "#CBD5E1",
                      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
                    },
                  }}
                >
                  <Stack spacing={2}>
                    <Stack
                      direction={{
                        xs: "column",
                        sm: "row",
                      }}
                      justifyContent="space-between"
                      alignItems={{
                        sm: "flex-start",
                      }}
                      spacing={2}
                    >
                      <Box>
                        <Typography
                          variant="h6"
                          fontWeight={800}
                          sx={{ color: "#0F2922" }}
                        >
                          {task.taskName}
                        </Typography>

                        <Typography
                          color="#6B7280"
                          sx={{
                            mt: 0.5,
                          }}
                        >
                          {task.description || "No description provided."}
                        </Typography>
                      </Box>

                      <Stack direction="row" spacing={1}>
                        <Chip
                          size="small"
                          label={task.status.replaceAll("_", " ")}
                          color={taskStatusColor[task.status]}
                        />

                        <Chip
                          size="small"
                          label={task.priority}
                          color={priorityColor[task.priority]}
                        />
                      </Stack>
                    </Stack>

                    <Typography variant="body2" color="#6B7280">
                      Due date: {task.dueDate}
                    </Typography>

                    {isEditing ? (
                      <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField
                          select
                          label="Task status"
                          value={status}
                          onChange={(event) =>
                            setStatus(event.target.value as Task["status"])
                          }
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "& fieldset": { borderColor: "#E5E7EB" },
                              "&:hover fieldset": { borderColor: "#CBD5E1" },
                              "&.Mui-focused fieldset": { borderColor: "#0F2922" },
                            },
                          }}
                        >
                          {[
                            "TODO",
                            "IN_PROGRESS",
                            "BLOCKED",
                            "COMPLETED",
                          ].map((option) => (
                            <MenuItem key={option} value={option}>
                              {option.replaceAll("_", " ")}
                            </MenuItem>
                          ))}
                        </TextField>

                        <TextField
                          label="Progress (%)"
                          type="number"
                          value={progress}
                          inputProps={{
                            min: 0,
                            max: 100,
                          }}
                          onChange={(event) =>
                            setProgress(Number(event.target.value))
                          }
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "& fieldset": { borderColor: "#E5E7EB" },
                              "&:hover fieldset": { borderColor: "#CBD5E1" },
                              "&.Mui-focused fieldset": { borderColor: "#0F2922" },
                            },
                          }}
                        />

                        <Stack direction="row" spacing={1.5}>
                          <Button
                            variant="contained"
                            onClick={() => handleSave(task)}
                            disabled={saving}
                            sx={{
                              backgroundColor: "#0F2922",
                              color: "#FFF",
                              borderRadius: 2,
                              textTransform: "none",
                              fontWeight: 700,
                              "&:hover": {
                                backgroundColor: "#0A1D18",
                              },
                            }}
                          >
                            {saving ? "Saving..." : "Save Update"}
                          </Button>

                          <Button
                            onClick={cancelEditing}
                            disabled={saving}
                            sx={{
                              color: "#374151",
                              borderRadius: 2,
                              textTransform: "none",
                              "&:hover": {
                                backgroundColor: "#F3F4F6",
                              },
                            }}
                          >
                            Cancel
                          </Button>
                        </Stack>
                      </Stack>
                    ) : (
                      <>
                        <Stack spacing={0.75}>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                          >
                            <Typography
                              variant="body2"
                              fontWeight={700}
                              sx={{ color: "#0F2922" }}
                            >
                              Progress
                            </Typography>

                            <Typography
                              variant="body2"
                              color="#6B7280"
                            >
                              {task.progressPercentage}%
                            </Typography>
                          </Stack>

                          <LinearProgress
                            variant="determinate"
                            value={task.progressPercentage}
                            sx={{
                              height: 8,
                              borderRadius: 5,
                              backgroundColor: "#F1F5F9",
                              "& .MuiLinearProgress-bar": {
                                backgroundColor: "#0F2922",
                                borderRadius: 5,
                              },
                            }}
                          />
                        </Stack>

                        <Box>
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<EditRounded />}
                            onClick={() => startEditing(task)}
                            sx={{
                              borderColor: "#E5E7EB",
                              color: "#0F2922",
                              borderRadius: 2,
                              textTransform: "none",
                              fontWeight: 600,
                              backgroundColor: "#FFFFFF",
                              "&:hover": {
                                borderColor: "#CBD5E1",
                                backgroundColor: "#F8FAFC",
                              },
                            }}
                          >
                            Update Task
                          </Button>
                        </Box>
                      </>
                    )}
                  </Stack>
                </Card>
              );
            })}
          </Stack>
        )}
      </Box>
    </Box>
  );
};

export default MyWorkPage;
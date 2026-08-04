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
  CreateMilestoneRequest,
  Milestone,
} from "../../types/projectTaskTypes";

import {
  createMilestone,
  deleteMilestone,
  getMilestonesByProjectId,
  updateMilestone,
} from "../../services/milestoneService";

import { extractErrorMessage } from "../../api/apiError";
import { milestoneStatusColor } from "./statusColors";
import { hasRole } from "../../utils/roleUtils";

const buildEmptyForm = (): CreateMilestoneRequest => ({
  milestoneName: "",
  description: "",
  targetDate: "",
  status: "NOT_STARTED",
});

interface Props {
  projectId: number;
}

const MilestonesTab = ({ projectId }: Props) => {
  const canManageMilestones = hasRole([
    "PROJECT_MANAGER",
  ]);

  const [milestones, setMilestones] = useState<
    Milestone[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [form, setForm] =
    useState<CreateMilestoneRequest>(
      buildEmptyForm()
    );

  const [saving, setSaving] =
    useState(false);

  const [formError, setFormError] =
    useState("");

  const loadMilestones = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data =
        await getMilestonesByProjectId(
          projectId
        );

      setMilestones(data);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not load milestones."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMilestones();
  }, [projectId]);

  const openCreateDialog = () => {
    if (!canManageMilestones) {
      return;
    }

    setEditingId(null);

    setForm(
      buildEmptyForm()
    );

    setFormError("");

    setDialogOpen(true);
  };

  const openEditDialog = (
    milestone: Milestone
  ) => {
    if (!canManageMilestones) {
      return;
    }

    setEditingId(
      milestone.id
    );

    setForm({
      milestoneName:
        milestone.milestoneName,

      description:
        milestone.description ?? "",

      targetDate:
        milestone.targetDate,

      status:
        milestone.status,
    });

    setFormError("");

    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!canManageMilestones) {
      return;
    }

    setFormError("");

    if (
      !form.milestoneName.trim() ||
      !form.targetDate
    ) {
      setFormError(
        "Please fill in all required fields."
      );

      return;
    }

    setSaving(true);

    try {
      if (editingId !== null) {
        await updateMilestone(
          editingId,
          form
        );
      } else {
        await createMilestone(
          projectId,
          form
        );
      }

      setDialogOpen(false);

      await loadMilestones();
    } catch (error) {
      setFormError(
        extractErrorMessage(
          error,
          "Could not save the milestone."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (
    milestoneId: number
  ) => {
    if (!canManageMilestones) {
      return;
    }

    const confirmed =
      window.confirm(
        "Delete this milestone?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await deleteMilestone(
        milestoneId
      );

      await loadMilestones();
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not delete the milestone."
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
        sx={{
          mb: 2,
        }}
      >
        <Box>
          <Typography
            variant="h6"
            fontWeight={800}
          >
            Milestones
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            Track important project
            delivery targets.
          </Typography>
        </Box>

        {canManageMilestones && (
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
            New Milestone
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
      ) : milestones.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            border:
              "1px solid #E6EAF0",

            borderRadius: 2,

            p: 4,

            textAlign:
              "center",
          }}
        >
          <Typography
            fontWeight={700}
          >
            No milestones defined
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 0.5,
            }}
          >
            {canManageMilestones
              ? "Create the first milestone for this project."
              : "No milestones are available for this project."}
          </Typography>
        </Paper>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            border:
              "1px solid #E6EAF0",

            borderRadius: 2,
          }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                  Milestone
                </TableCell>

                <TableCell>
                  Target date
                </TableCell>

                <TableCell>
                  Status
                </TableCell>

                {canManageMilestones && (
                  <TableCell
                    align="right"
                  >
                    Actions
                  </TableCell>
                )}
              </TableRow>
            </TableHead>

            <TableBody>
              {milestones.map(
                (milestone) => (
                  <TableRow
                    key={
                      milestone.id
                    }
                    hover
                  >
                    <TableCell>
                      <Typography
                        fontWeight={
                          700
                        }
                      >
                        {
                          milestone.milestoneName
                        }
                      </Typography>

                      {milestone.description && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            mt: 0.25,
                          }}
                        >
                          {
                            milestone.description
                          }
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      {
                        milestone.targetDate
                      }
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={
                          milestone.status.replaceAll(
                            "_",
                            " "
                          )
                        }
                        color={
                          milestoneStatusColor[
                            milestone
                              .status
                          ]
                        }
                      />
                    </TableCell>

                    {canManageMilestones && (
                      <TableCell
                        align="right"
                      >
                        <IconButton
                          size="small"
                          onClick={() =>
                            openEditDialog(
                              milestone
                            )
                          }
                        >
                          <EditRounded
                            fontSize="small"
                          />
                        </IconButton>

                        <IconButton
                          size="small"
                          color="error"
                          onClick={() =>
                            handleDelete(
                              milestone.id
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
        onClose={() => {
          if (!saving) {
            setDialogOpen(
              false
            );
          }
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          fontWeight={800}
        >
          {editingId !== null
            ? "Edit Milestone"
            : "New Milestone"}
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
                {formError}
              </Alert>
            )}

            <TextField
              label="Milestone name"
              value={
                form.milestoneName
              }
              onChange={(event) =>
                setForm({
                  ...form,

                  milestoneName:
                    event.target
                      .value,
                })
              }
              required
              fullWidth
            />

            <TextField
              label="Description"
              value={
                form.description ??
                ""
              }
              onChange={(event) =>
                setForm({
                  ...form,

                  description:
                    event.target
                      .value,
                })
              }
              multiline
              minRows={3}
              fullWidth
            />

            <TextField
              label="Target date"
              type="date"
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              value={
                form.targetDate
              }
              onChange={(event) =>
                setForm({
                  ...form,

                  targetDate:
                    event.target
                      .value,
                })
              }
              required
              fullWidth
            />

            <TextField
              select
              label="Status"
              value={
                form.status
              }
              onChange={(event) =>
                setForm({
                  ...form,

                  status:
                    event.target
                      .value as CreateMilestoneRequest["status"],
                })
              }
              fullWidth
            >
              {[
                "NOT_STARTED",
                "IN_PROGRESS",
                "COMPLETED",
                "DELAYED",
              ].map(
                (option) => (
                  <MenuItem
                    key={option}
                    value={option}
                  >
                    {option.replaceAll(
                      "_",
                      " "
                    )}
                  </MenuItem>
                )
              )}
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
              setDialogOpen(
                false
              )
            }
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={
              handleSave
            }
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MilestonesTab;
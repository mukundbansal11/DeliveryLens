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
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  AddRounded,
  CancelRounded,
  CheckCircleRounded,
  ChecklistRounded,
} from "@mui/icons-material";

import type {
  AssessChangeRequestRequest,
  ChangeRequest,
  ChangeRequestDecisionRequest,
  CreateChangeRequestRequest,
} from "../../types/impactAnalysisTypes";

import {
  assessChangeRequest,
  createChangeRequest,
  decideChangeRequest,
  getChangeRequestsByProjectId,
} from "../../services/changeRequestService";

import { extractErrorMessage } from "../../api/apiError";
import { changeRequestStatusColor } from "./statusColors";

import {
  getLoggedInUser,
  getLoggedInUserRole,
} from "../../utils/roleUtils";

interface Props {
  projectId: number;
}

const emptyCreateForm = (
  projectId: number
): CreateChangeRequestRequest => ({
  projectId,
  title: "",
  description: "",
  submittedByUserId: 0,
});

const emptyAssessForm: AssessChangeRequestRequest = {
  estimatedEffortHours: 0,
  estimatedScheduleImpactDays: 0,
  criticalPathAffected: false,
  assessmentSummary: "",
  assessedByUserId: 0,
};

const ChangeRequestsTab = ({
  projectId,
}: Props) => {
  const loggedInUser = getLoggedInUser();

  const role = getLoggedInUserRole();

  const currentUserId = loggedInUser?.id;

  const currentUserName = loggedInUser
    ? `${loggedInUser.firstName} ${loggedInUser.lastName}`
    : "Unknown user";

  const canSubmitChangeRequest =
    role === "PROJECT_MANAGER" ||
    role === "TEAM_LEAD";

  const canAssessChangeRequest =
    role === "TEAM_LEAD";

  const canDecideChangeRequest =
    role === "PROJECT_MANAGER";

  const [changeRequests, setChangeRequests] =
    useState<ChangeRequest[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [
    createDialogOpen,
    setCreateDialogOpen,
  ] = useState(false);

  const [createForm, setCreateForm] =
    useState<CreateChangeRequestRequest>(
      emptyCreateForm(projectId)
    );

  const [
    assessDialogTarget,
    setAssessDialogTarget,
  ] = useState<ChangeRequest | null>(
    null
  );

  const [assessForm, setAssessForm] =
    useState<AssessChangeRequestRequest>(
      emptyAssessForm
    );

  const [
    decisionDialogTarget,
    setDecisionDialogTarget,
  ] = useState<ChangeRequest | null>(
    null
  );

  const [
    decisionComment,
    setDecisionComment,
  ] = useState("");

  const [saving, setSaving] =
    useState(false);

  const [formError, setFormError] =
    useState("");

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data =
        await getChangeRequestsByProjectId(
          projectId
        );

      setChangeRequests(
        [...data].sort(
          (a, b) =>
            new Date(
              b.createdAt
            ).getTime() -
            new Date(
              a.createdAt
            ).getTime()
        )
      );
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Could not load change requests."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // eslint-disable-next-line
    // react-hooks/exhaustive-deps
  }, [projectId]);

  const openCreateDialog = () => {
    setCreateForm(
      emptyCreateForm(projectId)
    );

    setFormError("");

    setCreateDialogOpen(true);
  };

  const handleCreate = async () => {
    setFormError("");

    if (
      !createForm.title.trim() ||
      !createForm.description.trim()
    ) {
      setFormError(
        "Please fill in all required fields."
      );

      return;
    }

    if (!currentUserId) {
      setFormError(
        "Could not identify the logged-in user."
      );

      return;
    }

    setSaving(true);

    try {
      await createChangeRequest({
        ...createForm,
        submittedByUserId:
          currentUserId,
      });

      setCreateDialogOpen(false);

      await loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(
          error,
          "Could not submit the change request."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const openAssessDialog = (
    changeRequest: ChangeRequest
  ) => {
    setAssessForm(
      emptyAssessForm
    );

    setFormError("");

    setAssessDialogTarget(
      changeRequest
    );
  };

  const handleAssess = async () => {
    setFormError("");

    if (
      !assessForm
        .assessmentSummary
        .trim()
    ) {
      setFormError(
        "Assessment summary is required."
      );

      return;
    }

    if (
      assessForm
        .estimatedEffortHours < 0
    ) {
      setFormError(
        "Estimated effort cannot be negative."
      );

      return;
    }

    if (
      assessForm
        .estimatedScheduleImpactDays <
      0
    ) {
      setFormError(
        "Schedule impact cannot be negative."
      );

      return;
    }

    if (!currentUserId) {
      setFormError(
        "Could not identify the logged-in user."
      );

      return;
    }

    if (!assessDialogTarget) {
      return;
    }

    setSaving(true);

    try {
      await assessChangeRequest(
        assessDialogTarget.id,
        {
          ...assessForm,
          assessedByUserId:
            currentUserId,
        }
      );

      setAssessDialogTarget(
        null
      );

      await loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(
          error,
          "Could not assess this change request."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const openDecisionDialog = (
    changeRequest: ChangeRequest
  ) => {
    setDecisionComment("");

    setFormError("");

    setDecisionDialogTarget(
      changeRequest
    );
  };

  const handleDecision = async (
    status:
      | "APPROVED"
      | "REJECTED"
  ) => {
    setFormError("");

    if (!currentUserId) {
      setFormError(
        "Could not identify the logged-in user."
      );

      return;
    }

    if (!decisionDialogTarget) {
      return;
    }

    setSaving(true);

    const requestDto:
      ChangeRequestDecisionRequest = {
      status,
      decidedByUserId:
        currentUserId,
      decisionComment:
        decisionComment.trim() ||
        undefined,
    };

    try {
      await decideChangeRequest(
        decisionDialogTarget.id,
        requestDto
      );

      setDecisionDialogTarget(
        null
      );

      await loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(
          error,
          "Could not record the decision."
        )
      );
    } finally {
      setSaving(false);
    }
  };

 const getSubmittedByText = (changeRequest: ChangeRequest) => {
    if (changeRequest.submittedByUserId === currentUserId) {
      return currentUserName;
    }

    if (changeRequest.submittedByUserId) {
      return "Project Manager"; 
    }

    return "Project Manager";
  };

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Typography
          variant="h6"
          fontWeight={800}
        >
          Change Requests
        </Typography>

        {canSubmitChangeRequest && (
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
            Submit Change Request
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
      ) : changeRequests.length ===
        0 ? (
        <Typography
          color="text.secondary"
          sx={{ py: 3 }}
        >
          No change requests
          submitted yet.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {changeRequests.map(
            (cr) => (
              <Card
                key={cr.id}
                elevation={0}
                sx={{
                  border:
                    "1px solid #E6EAF0",
                  borderRadius: 3,
                }}
              >
                <CardContent>
                  <Stack
                    direction={{
                      xs: "column",
                      sm: "row",
                    }}
                    justifyContent="space-between"
                    alignItems={{
                      sm: "flex-start",
                    }}
                    spacing={1}
                    sx={{
                      mb: 1,
                    }}
                  >
                    <Box>
                      <Typography
                        fontWeight={700}
                      >
                        {cr.title}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Submitted by{" "}
                        {
                          getSubmittedByText(
                            cr
                          )
                        }
                      </Typography>
                    </Box>

                    <Stack
                      direction="row"
                      spacing={1}
                    >
                      <Chip
                        size="small"
                        label={
                          cr.status
                        }
                        color={
                          changeRequestStatusColor[
                            cr
                              .status
                          ]
                        }
                      />

                      {cr.highImpact && (
                        <Chip
                          size="small"
                          label="High impact"
                          color="error"
                        />
                      )}
                    </Stack>
                  </Stack>

                  <Typography
                    sx={{
                      mb: 1.5,
                    }}
                  >
                    {
                      cr.description
                    }
                  </Typography>

                  {cr.status !==
                    "SUBMITTED" && (
                    <Stack
                      direction={{
                        xs: "column",
                        sm: "row",
                      }}
                      spacing={2}
                      sx={{
                        mb: 1.5,
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Effort:{" "}
                        <strong>
                          {
                            cr
                              .estimatedEffortHours
                          }
                          h
                        </strong>
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Schedule
                        impact:{" "}
                        <strong>
                          {
                            cr
                              .estimatedScheduleImpactDays
                          }{" "}
                          days
                        </strong>
                      </Typography>

                      {cr
                        .criticalPathAffected && (
                        <Typography
                          variant="body2"
                          color="error"
                          fontWeight={700}
                        >
                          Critical path
                          affected
                        </Typography>
                      )}
                    </Stack>
                  )}

                  {cr
                    .assessmentSummary && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 1.5,
                      }}
                    >
                      Assessment:{" "}
                      {
                        cr
                          .assessmentSummary
                      }
                    </Typography>
                  )}

                  {cr
                    .decisionComment && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 1.5,
                      }}
                    >
                      Decision note:{" "}
                      {
                        cr
                          .decisionComment
                      }
                    </Typography>
                  )}

                  {cr.status ===
                    "SUBMITTED" &&
                    role ===
                      "PROJECT_MANAGER" && (
                      <Alert
                        severity="info"
                        sx={{
                          mb: 1.5,
                        }}
                      >
                        Assessment is
                        pending from the
                        Team Lead.
                      </Alert>
                    )}

                  {cr.status ===
                    "ASSESSED" &&
                    role ===
                      "TEAM_LEAD" && (
                      <Alert
                        severity="info"
                        sx={{
                          mb: 1.5,
                        }}
                      >
                        Assessment is
                        complete. Waiting
                        for Project Manager
                        approval.
                      </Alert>
                    )}

                  <Stack
                    direction="row"
                    spacing={1}
                  >
                    {cr.status ===
                      "SUBMITTED" &&
                      canAssessChangeRequest && (
                        <Button
                          size="small"
                          startIcon={
                            <ChecklistRounded />
                          }
                          onClick={() =>
                            openAssessDialog(
                              cr
                            )
                          }
                        >
                          Assess Impact
                        </Button>
                      )}

                    {cr.status ===
                      "ASSESSED" &&
                      canDecideChangeRequest && (
                        <Button
                          size="small"
                          color="success"
                          startIcon={
                            <CheckCircleRounded />
                          }
                          onClick={() =>
                            openDecisionDialog(
                              cr
                            )
                          }
                        >
                          Decide
                        </Button>
                      )}
                  </Stack>
                </CardContent>
              </Card>
            )
          )}
        </Stack>
      )}

      <Dialog
        open={
          createDialogOpen
        }
        onClose={() =>
          setCreateDialogOpen(
            false
          )
        }
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          fontWeight={800}
        >
          Submit Change Request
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
              label="Title"
              value={
                createForm
                  .title
              }
              onChange={(
                event
              ) =>
                setCreateForm({
                  ...createForm,
                  title:
                    event
                      .target
                      .value,
                })
              }
              required
              fullWidth
            />

            <TextField
              label="Description"
              value={
                createForm
                  .description
              }
              onChange={(
                event
              ) =>
                setCreateForm({
                  ...createForm,
                  description:
                    event
                      .target
                      .value,
                })
              }
              multiline
              minRows={3}
              required
              fullWidth
            />

            <TextField
              label="Submitted by"
              value={
                currentUserName
              }
              disabled
              fullWidth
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
              setCreateDialogOpen(
                false
              )
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={
              handleCreate
            }
            disabled={
              saving
            }
          >
            {saving
              ? "Submitting..."
              : "Submit"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(
          assessDialogTarget
        )}
        onClose={() =>
          setAssessDialogTarget(
            null
          )
        }
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          fontWeight={800}
        >
          Assess:{" "}
          {
            assessDialogTarget
              ?.title
          }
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

            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              spacing={2}
            >
              <TextField
                label="Estimated effort (hours)"
                type="number"
                inputProps={{
                  min: 0,
                }}
                value={
                  assessForm
                    .estimatedEffortHours
                }
                onChange={(
                  event
                ) =>
                  setAssessForm({
                    ...assessForm,
                    estimatedEffortHours:
                      Number(
                        event
                          .target
                          .value
                      ),
                  })
                }
                required
                fullWidth
              />

              <TextField
                label="Schedule impact (days)"
                type="number"
                inputProps={{
                  min: 0,
                }}
                value={
                  assessForm
                    .estimatedScheduleImpactDays
                }
                onChange={(
                  event
                ) =>
                  setAssessForm({
                    ...assessForm,
                    estimatedScheduleImpactDays:
                      Number(
                        event
                          .target
                          .value
                      ),
                  })
                }
                required
                fullWidth
              />
            </Stack>

            <TextField
              select
              label="Critical path affected?"
              value={
                assessForm
                  .criticalPathAffected
                  ? "yes"
                  : "no"
              }
              onChange={(
                event
              ) =>
                setAssessForm({
                  ...assessForm,
                  criticalPathAffected:
                    event
                      .target
                      .value ===
                    "yes",
                })
              }
              slotProps={{
                select: {
                  native:
                    true,
                },
              }}
              fullWidth
            >
              <option
                value="no"
              >
                No
              </option>

              <option
                value="yes"
              >
                Yes
              </option>
            </TextField>

            <TextField
              label="Assessment summary"
              value={
                assessForm
                  .assessmentSummary
              }
              onChange={(
                event
              ) =>
                setAssessForm({
                  ...assessForm,
                  assessmentSummary:
                    event
                      .target
                      .value,
                })
              }
              multiline
              minRows={2}
              required
              fullWidth
            />

            <TextField
              label="Assessed by"
              value={
                currentUserName
              }
              disabled
              fullWidth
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
              setAssessDialogTarget(
                null
              )
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={
              handleAssess
            }
            disabled={
              saving
            }
          >
            {saving
              ? "Saving..."
              : "Save Assessment"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(
          decisionDialogTarget
        )}
        onClose={() =>
          setDecisionDialogTarget(
            null
          )
        }
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          fontWeight={800}
        >
          Decision:{" "}
          {
            decisionDialogTarget
              ?.title
          }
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
              label="Decided by"
              value={
                currentUserName
              }
              disabled
              fullWidth
            />

            <TextField
              label="Decision comment (optional)"
              value={
                decisionComment
              }
              onChange={(
                event
              ) =>
                setDecisionComment(
                  event
                    .target
                    .value
                )
              }
              multiline
              minRows={2}
              fullWidth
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
              setDecisionDialogTarget(
                null
              )
            }
          >
            Cancel
          </Button>

          <Button
            color="error"
            startIcon={
              <CancelRounded />
            }
            onClick={() =>
              handleDecision(
                "REJECTED"
              )
            }
            disabled={
              saving
            }
          >
            Reject
          </Button>

          <Button
            variant="contained"
            color="success"
            startIcon={
              <CheckCircleRounded />
            }
            onClick={() =>
              handleDecision(
                "APPROVED"
              )
            }
            disabled={
              saving
            }
          >
            Approve
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ChangeRequestsTab;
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
  CheckCircleRounded,
  ChecklistRounded,
  CancelRounded,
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

interface Props {
  projectId: number;
}

const emptyCreateForm = (projectId: number): CreateChangeRequestRequest => ({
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

const ChangeRequestsTab = ({ projectId }: Props) => {
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateChangeRequestRequest>(
    emptyCreateForm(projectId)
  );

  const [assessDialogTarget, setAssessDialogTarget] = useState<ChangeRequest | null>(
    null
  );
  const [assessForm, setAssessForm] =
    useState<AssessChangeRequestRequest>(emptyAssessForm);

  const [decisionDialogTarget, setDecisionDialogTarget] =
    useState<ChangeRequest | null>(null);
  const [decisionComment, setDecisionComment] = useState("");
  const [decidedByUserId, setDecidedByUserId] = useState<number | "">("");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await getChangeRequestsByProjectId(projectId);
      setChangeRequests(
        data.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      );
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(error, "Could not load change requests.")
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
    setCreateForm(emptyCreateForm(projectId));
    setFormError("");
    setCreateDialogOpen(true);
  };

  const handleCreate = async () => {
    setFormError("");

    if (
      !createForm.title ||
      !createForm.description ||
      !createForm.submittedByUserId
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    setSaving(true);

    try {
      await createChangeRequest(createForm);
      setCreateDialogOpen(false);
      loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(error, "Could not submit the change request.")
      );
    } finally {
      setSaving(false);
    }
  };

  const openAssessDialog = (changeRequest: ChangeRequest) => {
    setAssessForm(emptyAssessForm);
    setFormError("");
    setAssessDialogTarget(changeRequest);
  };

  const handleAssess = async () => {
    setFormError("");

    if (
      !assessForm.assessmentSummary ||
      !assessForm.assessedByUserId ||
      assessForm.estimatedEffortHours === undefined ||
      assessForm.estimatedScheduleImpactDays === undefined
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (!assessDialogTarget) return;

    setSaving(true);

    try {
      await assessChangeRequest(assessDialogTarget.id, assessForm);
      setAssessDialogTarget(null);
      loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(error, "Could not assess this change request.")
      );
    } finally {
      setSaving(false);
    }
  };

  const openDecisionDialog = (changeRequest: ChangeRequest) => {
    setDecisionComment("");
    setDecidedByUserId("");
    setFormError("");
    setDecisionDialogTarget(changeRequest);
  };

  const handleDecision = async (status: "APPROVED" | "REJECTED") => {
    setFormError("");

    if (!decidedByUserId) {
      setFormError("Enter your user ID to record the decision.");
      return;
    }

    if (!decisionDialogTarget) return;

    setSaving(true);

    const requestDto: ChangeRequestDecisionRequest = {
      status,
      decidedByUserId: Number(decidedByUserId),
      decisionComment: decisionComment || undefined,
    };

    try {
      await decideChangeRequest(decisionDialogTarget.id, requestDto);
      setDecisionDialogTarget(null);
      loadData();
    } catch (error) {
      setFormError(
        extractErrorMessage(error, "Could not record the decision.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h6" fontWeight={800}>
          Change Requests
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddRounded />}
          onClick={openCreateDialog}
        >
          Submit Change Request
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
      ) : changeRequests.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 3 }}>
          No change requests submitted yet.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {changeRequests.map((cr) => (
            <Card key={cr.id} elevation={0} sx={{ border: "1px solid #E6EAF0", borderRadius: 3 }}>
              <CardContent>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ sm: "flex-start" }}
                  spacing={1}
                  sx={{ mb: 1 }}
                >
                  <Box>
                    <Typography fontWeight={700}>{cr.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Submitted by user {cr.submittedByUserId}
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={1}>
                    <Chip
                      size="small"
                      label={cr.status}
                      color={changeRequestStatusColor[cr.status]}
                    />
                    {cr.highImpact && (
                      <Chip size="small" label="High impact" color="error" />
                    )}
                  </Stack>
                </Stack>

                <Typography sx={{ mb: 1.5 }}>{cr.description}</Typography>

                {cr.status !== "SUBMITTED" && (
                  <Stack direction="row" spacing={3} sx={{ mb: 1.5 }}>
                    <Typography variant="body2" color="text.secondary">
                      Effort: <strong>{cr.estimatedEffortHours}h</strong>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Schedule impact:{" "}
                      <strong>{cr.estimatedScheduleImpactDays} days</strong>
                    </Typography>
                    {cr.criticalPathAffected && (
                      <Typography variant="body2" color="error" fontWeight={700}>
                        Critical path affected
                      </Typography>
                    )}
                  </Stack>
                )}

                {cr.assessmentSummary && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    Assessment: {cr.assessmentSummary}
                  </Typography>
                )}

                {cr.decisionComment && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    Decision note: {cr.decisionComment}
                  </Typography>
                )}

                <Stack direction="row" spacing={1}>
                  {cr.status === "SUBMITTED" && (
                    <Button
                      size="small"
                      startIcon={<ChecklistRounded />}
                      onClick={() => openAssessDialog(cr)}
                    >
                      Assess Impact
                    </Button>
                  )}

                  {cr.status === "ASSESSED" && (
                    <Button
                      size="small"
                      color="success"
                      startIcon={<CheckCircleRounded />}
                      onClick={() => openDecisionDialog(cr)}
                    >
                      Decide
                    </Button>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* Create dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>Submit Change Request</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              label="Title"
              value={createForm.title}
              onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
              required
            />

            <TextField
              label="Description"
              value={createForm.description}
              onChange={(e) =>
                setCreateForm({ ...createForm, description: e.target.value })
              }
              multiline
              minRows={3}
              required
            />

            <TextField
              label="Submitted by (user ID)"
              type="number"
              value={createForm.submittedByUserId || ""}
              onChange={(e) =>
                setCreateForm({
                  ...createForm,
                  submittedByUserId: Number(e.target.value),
                })
              }
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving}>
            {saving ? "Submitting..." : "Submit"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assess dialog */}
      <Dialog
        open={Boolean(assessDialogTarget)}
        onClose={() => setAssessDialogTarget(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight={800}>
          Assess: {assessDialogTarget?.title}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <Stack direction="row" spacing={2}>
              <TextField
                label="Estimated effort (hours)"
                type="number"
                inputProps={{ min: 0 }}
                value={assessForm.estimatedEffortHours}
                onChange={(e) =>
                  setAssessForm({
                    ...assessForm,
                    estimatedEffortHours: Number(e.target.value),
                  })
                }
                required
              />

              <TextField
                label="Schedule impact (days)"
                type="number"
                inputProps={{ min: 0 }}
                value={assessForm.estimatedScheduleImpactDays}
                onChange={(e) =>
                  setAssessForm({
                    ...assessForm,
                    estimatedScheduleImpactDays: Number(e.target.value),
                  })
                }
                required
              />
            </Stack>

            <TextField
              select
              label="Critical path affected?"
              value={assessForm.criticalPathAffected ? "yes" : "no"}
              onChange={(e) =>
                setAssessForm({
                  ...assessForm,
                  criticalPathAffected: e.target.value === "yes",
                })
              }
              slotProps={{ select: { native: true } }}
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </TextField>

            <TextField
              label="Assessment summary"
              value={assessForm.assessmentSummary}
              onChange={(e) =>
                setAssessForm({ ...assessForm, assessmentSummary: e.target.value })
              }
              multiline
              minRows={2}
              required
            />

            <TextField
              label="Assessed by (user ID)"
              type="number"
              value={assessForm.assessedByUserId || ""}
              onChange={(e) =>
                setAssessForm({
                  ...assessForm,
                  assessedByUserId: Number(e.target.value),
                })
              }
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setAssessDialogTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleAssess} disabled={saving}>
            {saving ? "Saving..." : "Save Assessment"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Decision dialog */}
      <Dialog
        open={Boolean(decisionDialogTarget)}
        onClose={() => setDecisionDialogTarget(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight={800}>
          Decision: {decisionDialogTarget?.title}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              label="Your user ID"
              type="number"
              value={decidedByUserId}
              onChange={(e) => setDecidedByUserId(Number(e.target.value))}
              required
            />

            <TextField
              label="Decision comment (optional)"
              value={decisionComment}
              onChange={(e) => setDecisionComment(e.target.value)}
              multiline
              minRows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setDecisionDialogTarget(null)}>Cancel</Button>
          <Button
            color="error"
            startIcon={<CancelRounded />}
            onClick={() => handleDecision("REJECTED")}
            disabled={saving}
          >
            Reject
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<CheckCircleRounded />}
            onClick={() => handleDecision("APPROVED")}
            disabled={saving}
          >
            Approve
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ChangeRequestsTab;

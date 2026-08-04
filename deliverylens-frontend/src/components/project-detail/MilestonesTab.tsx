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
import { AddRounded, DeleteRounded, EditRounded } from "@mui/icons-material";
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

const emptyForm: CreateMilestoneRequest = {
  milestoneName: "",
  description: "",
  targetDate: "",
  status: "NOT_STARTED",
};

interface Props {
  projectId: number;
}

const MilestonesTab = ({ projectId }: Props) => {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CreateMilestoneRequest>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadMilestones = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await getMilestonesByProjectId(projectId);
      setMilestones(data);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, "Could not load milestones."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMilestones();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const openCreateDialog = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setDialogOpen(true);
  };

  const openEditDialog = (milestone: Milestone) => {
    setEditingId(milestone.id);
    setForm({
      milestoneName: milestone.milestoneName,
      description: milestone.description ?? "",
      targetDate: milestone.targetDate,
      status: milestone.status,
    });
    setFormError("");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setFormError("");

    if (!form.milestoneName || !form.targetDate) {
      setFormError("Please fill in all required fields.");
      return;
    }

    setSaving(true);

    try {
      if (editingId) {
        await updateMilestone(editingId, form);
      } else {
        await createMilestone(projectId, form);
      }
      setDialogOpen(false);
      loadMilestones();
    } catch (error) {
      setFormError(extractErrorMessage(error, "Could not save the milestone."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (milestoneId: number) => {
    if (!window.confirm("Delete this milestone?")) return;

    try {
      await deleteMilestone(milestoneId);
      loadMilestones();
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, "Could not delete the milestone."));
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h6" fontWeight={800}>
          Milestones
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddRounded />}
          onClick={openCreateDialog}
        >
          New Milestone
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
      ) : milestones.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 3 }}>
          No milestones defined yet.
        </Typography>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E6EAF0" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Milestone</TableCell>
                <TableCell>Target date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {milestones.map((milestone) => (
                <TableRow key={milestone.id} hover>
                  <TableCell>
                    <Typography fontWeight={700}>
                      {milestone.milestoneName}
                    </Typography>
                    {milestone.description && (
                      <Typography variant="body2" color="text.secondary">
                        {milestone.description}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>{milestone.targetDate}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={milestone.status.replaceAll("_", " ")}
                      color={milestoneStatusColor[milestone.status]}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => openEditDialog(milestone)}>
                      <EditRounded fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(milestone.id)}>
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
        <DialogTitle fontWeight={800}>
          {editingId ? "Edit Milestone" : "New Milestone"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              label="Milestone name"
              value={form.milestoneName}
              onChange={(e) => setForm({ ...form, milestoneName: e.target.value })}
              required
            />

            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              multiline
              minRows={2}
            />

            <TextField
              label="Target date"
              type="date"
              slotProps={{ inputLabel: { shrink: true } }}
              value={form.targetDate}
              onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
              required
            />

            <TextField
              select
              label="Status"
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as CreateMilestoneRequest["status"],
                })
              }
            >
              {["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "DELAYED"].map(
                (option) => (
                  <MenuItem key={option} value={option}>
                    {option.replaceAll("_", " ")}
                  </MenuItem>
                )
              )}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MilestonesTab;

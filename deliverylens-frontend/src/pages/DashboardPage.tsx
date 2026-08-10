import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  ArrowForwardRounded,
  CheckCircleOutlineRounded,
  FolderOpenRounded,
  NotificationsOutlined,
  ReportProblemRounded,
  TaskAltRounded,
  WarningAmberRounded,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

import { getAllProjects } from "../services/projectService";
import { getTasksByProjectId } from "../services/taskService";
import { getNotificationsByUserId } from "../services/notificationService";
import { calculateHealth } from "../services/healthRiskService";
import { getLoggedInUser, getLoggedInUserRole, getLoggedInUserId } from "../utils/roleUtils";
import type { Project, Task } from "../types/projectTaskTypes";
import type { Notification } from "../types/notificationTypes";
import type { HealthRisk } from "../types/healthRiskTypes";
import { priorityColor, taskStatusColor } from "../components/project-detail/statusColors";

const COLORS = {
  background: "#FBFBF9",
  primary: "#16332E",
  textPrimary: "#15171B",
  textSecondary: "#5B5F68",
  textMuted: "#93968E",
  borderLight: "#E6E6E1",
  borderStrong: "#D7D7D0",
};

const FONTS = {
  display: "'Fraunces', serif",
  body: "'Inter', sans-serif",
  mono: "'IBM Plex Mono', monospace",
};

type RoleContent = {
  badge: string;
  message: string;
};

const ROLE_CONTENT: Record<string, RoleContent> = {
  PROJECT_MANAGER: {
    badge: "PROJECT MANAGER WORKSPACE",
    message: "Portfolio delivery oversight, project health tracking, and risk management.",
  },
  TEAM_LEAD: {
    badge: "TEAM LEAD WORKSPACE",
    message: "Team task execution, project schedule monitoring, and blocker resolution.",
  },
  TEAM_MEMBER: {
    badge: "TEAM MEMBER WORKSPACE",
    message: "Assigned task updates, execution progress, and delivery schedule priorities.",
  },
};

const DEFAULT_CONTENT: RoleContent = {
  badge: "WORKSPACE",
  message: "Welcome to your project delivery workspace.",
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const user = getLoggedInUser();
  const userRole = getLoggedInUserRole();
  const userId = getLoggedInUserId();

  const formattedRole = userRole ? userRole.replaceAll("_", " ") : "USER";
  const firstName = user?.firstName || "User";
  const content = (userRole && ROLE_CONTENT[userRole]) || DEFAULT_CONTENT;

  const [projects, setProjects] = useState<Project[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [projectHealthMap, setProjectHealthMap] = useState<Record<number, HealthRisk>>({});
  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, userRole]);

  const loadDashboardData = async () => {
    setLoadingData(true);
    setError("");

    try {
      // 1. Fetch authorized projects based on backend scoping
      const loadedProjects = await getAllProjects();
      setProjects(loadedProjects);

      // 2. Fetch tasks for authorized projects
      const tasksPromises = loadedProjects.map((p) =>
        getTasksByProjectId(p.id).catch(() => [] as Task[])
      );
      const tasksNested = await Promise.all(tasksPromises);
      const combinedTasks = tasksNested.flat();
      setAllTasks(combinedTasks);

      // 3. Fetch notifications for current user
      if (userId) {
        const notifs = await getNotificationsByUserId(userId).catch(() => [] as Notification[]);
        setNotifications(notifs.slice(0, 4));
      }

      // 4. Fetch health summaries for PM and TL views
      if (userRole === "PROJECT_MANAGER" || userRole === "TEAM_LEAD") {
        const healthEntries = await Promise.all(
          loadedProjects.map(async (p) => {
            try {
              const res = await calculateHealth(p.id);
              return [p.id, res] as const;
            } catch {
              return null;
            }
          })
        );
        const map: Record<number, HealthRisk> = {};
        healthEntries.forEach((entry) => {
          if (entry) {
            map[entry[0]] = entry[1];
          }
        });
        setProjectHealthMap(map);
      }
    } catch {
      setError("Unable to load complete dashboard information.");
    } finally {
      setLoadingData(false);
    }
  };

  // Derived Work Metrics
  const myAssignedTasks = userId
    ? allTasks.filter((t) => t.assigneeId === userId)
    : [];

  const completedTasks = allTasks.filter((t) => t.status === "COMPLETED");
  const inProgressTasks = allTasks.filter((t) => t.status === "IN_PROGRESS");
  const blockedTasks = allTasks.filter((t) => t.status === "BLOCKED");

  const todayStr = new Date().toISOString().split("T")[0];
  const overdueTasks = allTasks.filter(
    (t) => t.status !== "COMPLETED" && t.dueDate && t.dueDate < todayStr
  );

  const myOverdueOrBlocked = myAssignedTasks.filter(
    (t) => t.status === "BLOCKED" || (t.dueDate && t.dueDate < todayStr && t.status !== "COMPLETED")
  );

  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
  const sevenDaysStr = sevenDaysFromNow.toISOString().split("T")[0];

  const myUpcomingTasks = myAssignedTasks.filter(
    (t) =>
      t.status !== "COMPLETED" &&
      t.dueDate &&
      t.dueDate >= todayStr &&
      t.dueDate <= sevenDaysStr
  );

  // Health counts for PM/TL
  const greenProjectsCount = Object.values(projectHealthMap).filter(
    (h) => h.healthStatus === "GREEN"
  ).length;
  const yellowProjectsCount = Object.values(projectHealthMap).filter(
    (h) => h.healthStatus === "YELLOW"
  ).length;
  const redProjectsCount = Object.values(projectHealthMap).filter(
    (h) => h.healthStatus === "RED"
  ).length;

  return (
    <Box
      sx={{
        maxWidth: 1200,
        mx: "auto",
        pt: 1,
        px: 1,
        pb: 5,
        "@keyframes heroFadeUp": {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "@keyframes nodeFadeIn": {
          "0%": { opacity: 0, transform: "scale(0.85)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
        "@keyframes nodePulse": {
          "0%": { opacity: 0.55 },
          "50%": { opacity: 1 },
          "100%": { opacity: 0.55 },
        },
        "@keyframes dotMove": {
          "0%": { offsetDistance: "0%", opacity: 0 },
          "10%": { opacity: 1 },
          "90%": { opacity: 1 },
          "100%": { offsetDistance: "100%", opacity: 0 },
        },
        "@media (prefers-reduced-motion: reduce)": {
          "& *": { animation: "none !important", transition: "none !important" },
        },
      }}
    >
      {/* Compact Executive Hero Section with Subtle Backgrounded SVG */}
      <Box
        sx={{
          bgcolor: COLORS.background,
          p: { xs: 2.5, sm: 3 },
          borderRadius: 2.5,
          border: `1px solid ${COLORS.borderLight}`,
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: "center",
          justifyContent: "space-between",
          gap: { xs: 3, md: 4 },
          overflow: "hidden",
          mb: 3,
        }}
      >
        <Box
          sx={{
            flex: 1,
            width: "100%",
            maxWidth: 520,
            animation: "heroFadeUp 0.4s ease-out both",
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              letterSpacing: "0.08em",
              color: COLORS.primary,
              border: `1px solid ${COLORS.borderStrong}`,
              display: "inline-block",
              px: 1,
              py: 0.3,
              borderRadius: 1,
              mb: 1.5,
              bgcolor: "#FFFFFF",
              fontWeight: 600,
            }}
          >
            {content.badge}
          </Typography>

          <Typography
            sx={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: { xs: 22, sm: 26, md: 28 },
              lineHeight: 1.25,
              letterSpacing: "-0.5px",
              color: COLORS.textPrimary,
              mb: 1,
            }}
          >
            Welcome back, {firstName} 👋
          </Typography>

          <Typography
            sx={{
              color: COLORS.textSecondary,
              fontFamily: FONTS.body,
              fontSize: { xs: 13, md: 14 },
              lineHeight: 1.5,
              maxWidth: 480,
            }}
          >
            {content.message}
          </Typography>
        </Box>

        {/* Subtle SVG Network Graphic */}
        <Box
          sx={{
            width: { xs: "100%", md: 320 },
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            opacity: 0.85,
          }}
        >
          <Box
            component="svg"
            viewBox="0 0 420 220"
            sx={{
              width: "100%",
              height: "auto",
              maxHeight: { xs: 120, md: 140 },
              display: "block",
            }}
          >
            <path d="M 40 170 C 100 170, 100 60, 160 60" stroke={COLORS.borderStrong} strokeWidth="1.5" fill="none" />
            <path d="M 160 60 C 210 60, 210 120, 260 120" stroke={COLORS.borderStrong} strokeWidth="1.5" fill="none" />
            <path d="M 260 120 C 300 120, 300 40, 350 40" stroke={COLORS.borderStrong} strokeWidth="1.5" fill="none" />
            <path d="M 160 60 C 190 60, 190 170, 260 170" stroke={COLORS.borderStrong} strokeWidth="1.5" fill="none" />

            <circle
              cx="40"
              cy="170"
              r="6"
              fill={COLORS.background}
              stroke={COLORS.borderStrong}
              strokeWidth="1.5"
              style={{ animation: "nodeFadeIn 0.5s ease-out both", animationDelay: "0.1s" }}
            />
            <circle
              cx="160"
              cy="60"
              r="7"
              fill={COLORS.primary}
              style={{
                animation: "nodeFadeIn 0.5s ease-out both, nodePulse 3.2s ease-in-out infinite",
                animationDelay: "0.2s, 0.7s",
              }}
            />
            <circle
              cx="260"
              cy="120"
              r="6"
              fill={COLORS.background}
              stroke={COLORS.borderStrong}
              strokeWidth="1.5"
              style={{ animation: "nodeFadeIn 0.5s ease-out both", animationDelay: "0.3s" }}
            />
            <circle
              cx="350"
              cy="40"
              r="6"
              fill={COLORS.background}
              stroke={COLORS.borderStrong}
              strokeWidth="1.5"
              style={{ animation: "nodeFadeIn 0.5s ease-out both", animationDelay: "0.4s" }}
            />
            <circle
              cx="260"
              cy="170"
              r="6"
              fill={COLORS.background}
              stroke={COLORS.borderStrong}
              strokeWidth="1.5"
              style={{ animation: "nodeFadeIn 0.5s ease-out both", animationDelay: "0.5s" }}
            />

            <circle
              r="3"
              fill={COLORS.primary}
              style={{
                offsetPath: "path('M 40 170 C 100 170, 100 60, 160 60')",
                animation: "dotMove 5s linear infinite",
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Error Notice */}
      {error && (
        <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {loadingData ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress size={28} sx={{ color: "#0F2922" }} />
        </Box>
      ) : (
        <Stack spacing={3}>
          {/* ============================================================== */}
          {/* PROJECT MANAGER DASHBOARD                                      */}
          {/* ============================================================== */}
          {userRole === "PROJECT_MANAGER" && (
            <Stack spacing={3}>
              {/* Compact Enterprise KPI Summary Row */}
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 2.5,
                      border: "1px solid #E6EAF0",
                      p: 2,
                      bgcolor: "#FFFFFF",
                      cursor: "pointer",
                      "&:hover": { borderColor: "#CBD5E1" },
                    }}
                    onClick={() => navigate("/projects")}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", fontSize: 11 }}>
                        Portfolio Scope
                      </Typography>
                      <FolderOpenRounded sx={{ color: "#0F2922", fontSize: 20 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={800} color="#0F2922">
                      {projects.length} Projects
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      Managed by you
                    </Typography>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 2.5,
                      border: "1px solid #E6EAF0",
                      p: 2,
                      bgcolor: "#FFFFFF",
                      cursor: "pointer",
                      "&:hover": { borderColor: "#CBD5E1" },
                    }}
                    onClick={() => navigate("/health-risks")}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", fontSize: 11 }}>
                        Health Snapshot
                      </Typography>
                      <CheckCircleOutlineRounded sx={{ color: "#16A34A", fontSize: 20 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={800} color="#15803D">
                      {greenProjectsCount} Healthy
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {yellowProjectsCount} Warning, {redProjectsCount} Critical
                    </Typography>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 2.5,
                      border: "1px solid #E6EAF0",
                      p: 2,
                      bgcolor: "#FFFFFF",
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", fontSize: 11 }}>
                        Delivery Attention
                      </Typography>
                      <WarningAmberRounded sx={{ color: blockedTasks.length > 0 || overdueTasks.length > 0 ? "#DC2626" : "#16A34A", fontSize: 20 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={800} color={blockedTasks.length > 0 || overdueTasks.length > 0 ? "#DC2626" : "#15803D"}>
                      {blockedTasks.length + overdueTasks.length} Items
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {blockedTasks.length} blocked, {overdueTasks.length} overdue
                    </Typography>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 2.5,
                      border: "1px solid #E6EAF0",
                      p: 2,
                      bgcolor: "#FFFFFF",
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", fontSize: 11 }}>
                        Activity Log
                      </Typography>
                      <NotificationsOutlined sx={{ color: "#D97706", fontSize: 20 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={800} color="#0F2922">
                      {notifications.length} Recent
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      System notifications
                    </Typography>
                  </Card>
                </Grid>
              </Grid>

              {/* My Project Portfolio Section */}
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, md: 8 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2.5, bgcolor: "#FFFFFF" }}>
                    <Typography variant="subtitle1" fontWeight={700} color="#0F2922" sx={{ mb: 2 }}>
                      My Project Portfolio
                    </Typography>

                    {projects.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: "center" }}>
                        No projects managed yet.
                      </Typography>
                    ) : (
                      <Stack spacing={1.5}>
                        {projects.map((proj) => {
                          const health = projectHealthMap[proj.id];
                          return (
                            <Paper
                              key={proj.id}
                              elevation={0}
                              sx={{
                                p: 2,
                                borderRadius: 2,
                                border: "1px solid #E2E8F0",
                                bgcolor: "#F8FAFC",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                flexWrap: "wrap",
                                gap: 1.5,
                                "&:hover": { borderColor: "#CBD5E1", cursor: "pointer" },
                              }}
                              onClick={() => navigate(`/projects/${proj.id}`)}
                            >
                              <Box sx={{ flex: 1, minWidth: 220 }}>
                                <Typography variant="subtitle2" fontWeight={700} color="#0F2922">
                                  {proj.projectName}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.85rem" }}>
                                  {proj.description || "No description provided."}
                                </Typography>
                                <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap", gap: 0.5 }}>
                                  <Chip size="small" label={proj.status} color="primary" variant="outlined" sx={{ height: 22, fontSize: 11 }} />
                                  <Chip size="small" label={`Priority: ${proj.priority}`} color="default" sx={{ height: 22, fontSize: 11 }} />
                                  {health && (
                                    <Chip
                                      size="small"
                                      label={`Health: ${health.healthScore}/100 (${health.healthStatus})`}
                                      color={health.healthStatus === "GREEN" ? "success" : health.healthStatus === "YELLOW" ? "warning" : "error"}
                                      sx={{ fontWeight: 700, height: 22, fontSize: 11 }}
                                    />
                                  )}
                                </Stack>
                              </Box>

                              <Button size="small" endIcon={<ArrowForwardRounded />} sx={{ textTransform: "none", fontWeight: 700, fontSize: "0.85rem" }}>
                                Open Project
                              </Button>
                            </Paper>
                          );
                        })}
                      </Stack>
                    )}
                  </Card>
                </Grid>

                {/* Portfolio Health & Activity Summary */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2.5, bgcolor: "#FFFFFF", height: "100%" }}>
                    <Typography variant="subtitle1" fontWeight={700} color="#0F2922" sx={{ mb: 2 }}>
                      Portfolio Health Breakdown
                    </Typography>

                    <Stack spacing={1.5}>
                      <Box sx={{ p: 1.5, bgcolor: "#F0FDF4", borderRadius: 2, border: "1px solid #BBF7D0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography variant="body2" color="#166534" fontWeight={600}>
                          Healthy Projects (GREEN)
                        </Typography>
                        <Typography variant="subtitle1" fontWeight={800} color="#15803D">
                          {greenProjectsCount}
                        </Typography>
                      </Box>

                      <Box sx={{ p: 1.5, bgcolor: "#FEFCE8", borderRadius: 2, border: "1px solid #FEF08A", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography variant="body2" color="#854D0E" fontWeight={600}>
                          Warning Projects (YELLOW)
                        </Typography>
                        <Typography variant="subtitle1" fontWeight={800} color="#A16207">
                          {yellowProjectsCount}
                        </Typography>
                      </Box>

                      <Box sx={{ p: 1.5, bgcolor: "#FEF2F2", borderRadius: 2, border: "1px solid #FECACA", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography variant="body2" color="#991B1B" fontWeight={600}>
                          Critical Risk (RED)
                        </Typography>
                        <Typography variant="subtitle1" fontWeight={800} color="#B91C1C">
                          {redProjectsCount}
                        </Typography>
                      </Box>
                    </Stack>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="subtitle2" fontWeight={700} color="#0F2922" sx={{ mb: 1 }}>
                      Recent Notifications
                    </Typography>
                    {notifications.length === 0 ? (
                      <Typography variant="caption" color="text.secondary">
                        No recent notifications.
                      </Typography>
                    ) : (
                      <Stack spacing={1}>
                        {notifications.slice(0, 3).map((n) => (
                          <Box key={n.id} sx={{ p: 1.2, bgcolor: "#F8FAFC", borderRadius: 1.5, border: "1px solid #E2E8F0" }}>
                            <Typography variant="caption" color="#0F2922" fontWeight={500} display="block">
                              {n.message}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    )}
                  </Card>
                </Grid>
              </Grid>
            </Stack>
          )}

          {/* ============================================================== */}
          {/* TEAM LEAD DASHBOARD                                            */}
          {/* ============================================================== */}
          {userRole === "TEAM_LEAD" && (
            <Stack spacing={3}>
              {/* Compact Enterprise KPI Summary Row */}
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2, bgcolor: "#FFFFFF" }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", fontSize: 11 }}>
                      My Led Projects
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color="#0F2922" sx={{ mt: 0.5 }}>
                      {projects.length}
                    </Typography>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2, bgcolor: "#FFFFFF" }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", fontSize: 11 }}>
                      Active Team Tasks
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color="#0284C7" sx={{ mt: 0.5 }}>
                      {inProgressTasks.length} / {allTasks.length}
                    </Typography>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2, bgcolor: "#FFFFFF" }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", fontSize: 11 }}>
                      Blocked / Overdue
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color={blockedTasks.length + overdueTasks.length > 0 ? "#DC2626" : "#15803D"} sx={{ mt: 0.5 }}>
                      {blockedTasks.length + overdueTasks.length}
                    </Typography>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2, bgcolor: "#FFFFFF" }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", fontSize: 11 }}>
                      Activity Log
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color="#0F2922" sx={{ mt: 0.5 }}>
                      {notifications.length}
                    </Typography>
                  </Card>
                </Grid>
              </Grid>

              {/* My Led Projects */}
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, md: 7 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2.5, bgcolor: "#FFFFFF" }}>
                    <Typography variant="subtitle1" fontWeight={700} color="#0F2922" sx={{ mb: 2 }}>
                      My Led Projects
                    </Typography>
                    {projects.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                        You are not currently assigned as Team Lead for any active projects.
                      </Typography>
                    ) : (
                      <Stack spacing={1.5}>
                        {projects.map((proj) => (
                          <Paper
                            key={proj.id}
                            elevation={0}
                            sx={{
                              p: 2,
                              borderRadius: 2,
                              border: "1px solid #E2E8F0",
                              bgcolor: "#F8FAFC",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              cursor: "pointer",
                              "&:hover": { borderColor: "#CBD5E1" },
                            }}
                            onClick={() => navigate(`/projects/${proj.id}`)}
                          >
                            <Box>
                              <Typography variant="subtitle2" fontWeight={700} color="#0F2922">
                                {proj.projectName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Target End Date: {proj.plannedEndDate || "TBD"}
                              </Typography>
                            </Box>
                            <Button size="small" endIcon={<ArrowForwardRounded />} sx={{ textTransform: "none", fontWeight: 700 }}>
                              Team Tasks
                            </Button>
                          </Paper>
                        ))}
                      </Stack>
                    )}
                  </Card>
                </Grid>

                {/* Team Execution Summary */}
                <Grid size={{ xs: 12, md: 5 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2.5, bgcolor: "#FFFFFF", height: "100%" }}>
                    <Typography variant="subtitle1" fontWeight={700} color="#0F2922" sx={{ mb: 2 }}>
                      Team Execution Summary
                    </Typography>
                    <Stack spacing={1.5}>
                      <Box sx={{ p: 1.5, bgcolor: "#F0FDF4", borderRadius: 2, border: "1px solid #BBF7D0", display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" fontWeight={600} color="#15803D">Completed Tasks</Typography>
                        <Typography variant="body2" fontWeight={800} color="#15803D">{completedTasks.length}</Typography>
                      </Box>
                      <Box sx={{ p: 1.5, bgcolor: "#F0F9FF", borderRadius: 2, border: "1px solid #BAE6FD", display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" fontWeight={600} color="#0369A1">In Progress Tasks</Typography>
                        <Typography variant="body2" fontWeight={800} color="#0369A1">{inProgressTasks.length}</Typography>
                      </Box>
                      <Box sx={{ p: 1.5, bgcolor: "#FEF2F2", borderRadius: 2, border: "1px solid #FECACA", display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" fontWeight={600} color="#B91C1C">Blocked / Overdue</Typography>
                        <Typography variant="body2" fontWeight={800} color="#B91C1C">{blockedTasks.length + overdueTasks.length}</Typography>
                      </Box>
                    </Stack>
                  </Card>
                </Grid>
              </Grid>
            </Stack>
          )}

          {/* ============================================================== */}
          {/* TEAM MEMBER DASHBOARD                                          */}
          {/* ============================================================== */}
          {userRole === "TEAM_MEMBER" && (
            <Stack spacing={3}>
              {/* Attention Alert Banner */}
              {myOverdueOrBlocked.length > 0 && (
                <Alert severity="error" icon={<ReportProblemRounded />} sx={{ borderRadius: 2.5 }}>
                  <Typography variant="body2" fontWeight={700}>
                    Attention Required: You have {myOverdueOrBlocked.length} assigned task(s) that are currently blocked or overdue!
                  </Typography>
                </Alert>
              )}

              {/* My Assigned Work Section */}
              <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2.5, bgcolor: "#FFFFFF" }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700} color="#0F2922">
                    My Assigned Work ({myAssignedTasks.length})
                  </Typography>
                  <Button size="small" onClick={() => navigate("/my-work")} sx={{ textTransform: "none", fontWeight: 700 }}>
                    Open My Work
                  </Button>
                </Box>

                {myAssignedTasks.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: "center" }}>
                    You currently have no tasks assigned to you.
                  </Typography>
                ) : (
                  <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E6EAF0", borderRadius: 2 }}>
                    <Table size="small">
                      <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Task Name</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Priority</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Due Date</TableCell>
                          <TableCell sx={{ fontWeight: 700, width: 140 }}>Progress</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {myAssignedTasks.map((t) => (
                          <TableRow key={t.id} hover onClick={() => navigate("/my-work")} sx={{ cursor: "pointer" }}>
                            <TableCell>
                              <Typography variant="body2" fontWeight={700} color="#0F2922">
                                {t.taskName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                #{t.id}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip size="small" label={t.status.replaceAll("_", " ")} color={taskStatusColor[t.status]} sx={{ height: 22, fontSize: 11 }} />
                            </TableCell>
                            <TableCell>
                              <Chip size="small" label={t.priority} color={priorityColor[t.priority]} sx={{ height: 22, fontSize: 11 }} />
                            </TableCell>
                            <TableCell>{t.dueDate || "No due date"}</TableCell>
                            <TableCell>
                              <Stack spacing={0.5}>
                                <LinearProgress variant="determinate" value={t.progressPercentage} sx={{ borderRadius: 5, height: 6 }} />
                                <Typography variant="caption" color="text.secondary">
                                  {t.progressPercentage}%
                                </Typography>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Card>

              {/* Upcoming Due Work Grid */}
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2.5, bgcolor: "#FFFFFF", height: "100%" }}>
                    <Typography variant="subtitle2" fontWeight={700} color="#0F2922" sx={{ mb: 1.5 }}>
                      Upcoming Work (Due in Next 7 Days)
                    </Typography>
                    {myUpcomingTasks.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        No tasks due within the next 7 days.
                      </Typography>
                    ) : (
                      <Stack spacing={1}>
                        {myUpcomingTasks.map((t) => (
                          <Paper key={t.id} elevation={0} sx={{ p: 1.5, bgcolor: "#F8FAFC", borderRadius: 2, border: "1px solid #E2E8F0" }}>
                            <Typography variant="body2" fontWeight={700} color="#0F2922">
                              {t.taskName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Due Date: {t.dueDate}
                            </Typography>
                          </Paper>
                        ))}
                      </Stack>
                    )}
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Card elevation={0} sx={{ borderRadius: 2.5, border: "1px solid #E6EAF0", p: 2.5, bgcolor: "#FFFFFF", height: "100%" }}>
                    <Typography variant="subtitle2" fontWeight={700} color="#0F2922" sx={{ mb: 1.5 }}>
                      Recent Activity & Notifications
                    </Typography>
                    {notifications.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        No recent notifications.
                      </Typography>
                    ) : (
                      <Stack spacing={1}>
                        {notifications.slice(0, 3).map((n) => (
                          <Paper key={n.id} elevation={0} sx={{ p: 1.5, bgcolor: "#F8FAFC", borderRadius: 2, border: "1px solid #E2E8F0" }}>
                            <Typography variant="caption" color="#0F2922" fontWeight={500} display="block">
                              {n.message}
                            </Typography>
                          </Paper>
                        ))}
                      </Stack>
                    )}
                  </Card>
                </Grid>
              </Grid>
            </Stack>
          )}
        </Stack>
      )}
    </Box>
  );
};

export default DashboardPage;
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Divider, Stack, Typography } from "@mui/material";
import { CheckCircleOutlineRounded, MarkEmailReadOutlined, NotificationsNoneRounded, RefreshRounded } from "@mui/icons-material";
import { useEffect, useState } from "react";

import { getNotificationsByUserId, getUnreadNotificationCount, markNotificationAsRead } from "../services/notificationService";
import type { Notification } from "../types/notificationTypes";

interface LoggedInUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
}

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const storedUser = localStorage.getItem("user");
  const user: LoggedInUser | null = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    if (!user?.id) {
      setError("Unable to identify the logged-in user.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [notificationsResponse, unreadCountResponse] = await Promise.all([
        getNotificationsByUserId(user.id),
        getUnreadNotificationCount(user.id),
      ]);

      setNotifications(notificationsResponse);
      setUnreadCount(unreadCountResponse);
    } catch {
      setError("Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      setUpdatingId(notificationId);
      setError("");

      const updatedNotification = await markNotificationAsRead(notificationId);

      setNotifications((currentNotifications) =>
        currentNotifications.map((notification) =>
          notification.id === notificationId ? updatedNotification : notification
        )
      );

      setUnreadCount((currentCount) => Math.max(0, currentCount - 1));
    } catch {
      setError("Unable to mark the notification as read.");
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDateTime = (value: string) => {
    if (!value) return "";
    return new Date(value).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 2, sm: 4 },
        backgroundColor: "#F8F9FA",
      }}
    >
      <Box sx={{ maxWidth: 1100, mx: "auto", pb: 4 }}>
        {/* Page Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            justify: "space-between",
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
            mb: 4,
          }}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                letterSpacing: "-0.5px",
                color: "#0F2922",
                fontFamily: "'Serif', 'Georgia', sans-serif",
              }}
            >
              Notifications
            </Typography>
            <Typography color="#6B7280" variant="body1" sx={{ mt: 0.5 }}>
              Review important project delivery updates, task assignments, and system alerts.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <RefreshRounded />}
            disabled={loading}
            onClick={loadNotifications}
            sx={{
              borderRadius: 2.5,
              fontWeight: 700,
              textTransform: "none",
              borderColor: "#E5E7EB",
              color: "#0F2922",
              backgroundColor: "#FFFFFF",
              "&:hover": { borderColor: "#CBD5E1", backgroundColor: "#F8FAFC" },
            }}
          >
            Refresh
          </Button>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Metrics Row */}
        <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ mb: 4 }}>
          <Card
            elevation={0}
            sx={{
              flex: 1,
              borderRadius: "20px",
              border: "1px solid #E5E7EB",
              boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
              backgroundColor: "#FFFFFF",
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: "0.5px", color: "#6B7280" }}>
                Total Notifications
              </Typography>
              <Typography variant="h3" fontWeight={900} sx={{ mt: 1, letterSpacing: "-1px", color: "#0F2922" }}>
                {notifications.length}
              </Typography>
            </CardContent>
          </Card>

          <Card
            elevation={0}
            sx={{
              flex: 1,
              borderRadius: "20px",
              border: "1px solid #E5E7EB",
              boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
              backgroundColor: "#FFFFFF",
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: "0.5px", color: "#6B7280" }}>
                Unread Notifications
              </Typography>
              <Typography variant="h3" fontWeight={900} sx={{ mt: 1, letterSpacing: "-1px", color: unreadCount > 0 ? "#2563EB" : "#0F2922" }}>
                {unreadCount}
              </Typography>
            </CardContent>
          </Card>
        </Stack>

        {/* Notification List Container */}
        <Card
          elevation={0}
          sx={{
            borderRadius: "20px",
            border: "1px solid #E5E7EB",
            boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
            backgroundColor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 2.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#F8FAFC",
              borderBottom: "1px solid #E5E7EB",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <NotificationsNoneRounded sx={{ color: "#6B7280" }} />
              <Typography fontWeight={800} variant="subtitle1" sx={{ color: "#0F2922" }}>
                Notification History
              </Typography>
            </Box>
            {unreadCount > 0 && (
              <Chip
                label={`${unreadCount} New`}
                size="small"
                sx={{ fontWeight: 700, backgroundColor: "#EFF6FF", color: "#2563EB", border: "1px solid #BFDBFE" }}
              />
            )}
          </Box>

          {loading && (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress size={32} sx={{ color: "#0F2922" }} />
            </Box>
          )}

          {!loading && notifications.length === 0 && (
            <Box sx={{ textAlign: "center", py: 8, px: 3 }}>
              <NotificationsNoneRounded sx={{ fontSize: 48, color: "#9CA3AF", mb: 1.5 }} />
              <Typography variant="h6" fontWeight={800} sx={{ color: "#0F2922" }}>
                No notifications yet
              </Typography>
              <Typography color="#6B7280" variant="body2" sx={{ mt: 0.5 }}>
                Project delivery alerts and important updates will appear here.
              </Typography>
            </Box>
          )}

          {!loading &&
            notifications.map((notification, index) => (
              <Box key={notification.id}>
                <Box
                  sx={{
                    px: 3,
                    py: 2.5,
                    display: "flex",
                    alignItems: { xs: "flex-start", sm: "center" },
                    justifyContent: "space-between",
                    gap: 3,
                    flexDirection: { xs: "column", sm: "row" },
                    backgroundColor: notification.isRead ? "#FFFFFF" : "#F0F7FF",
                    transition: "background-color 0.2s ease",
                    "&:hover": {
                      backgroundColor: notification.isRead ? "#F8FAFC" : "#E6F0FA",
                    },
                  }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                      <Chip
                        size="small"
                        label={notification.isRead ? "Read" : "Unread"}
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.725rem",
                          height: 22,
                          backgroundColor: notification.isRead ? "#F1F5F9" : "#DBEAFE",
                          color: notification.isRead ? "#64748B" : "#1E40AF",
                          borderRadius: "6px",
                        }}
                      />
                      <Typography variant="caption" color="#6B7280" fontWeight={500}>
                        {formatDateTime(notification.createdAt)}
                      </Typography>
                    </Stack>

                    <Typography
                      variant="body1"
                      sx={{
                        fontWeight: notification.isRead ? 400 : 600,
                        color: notification.isRead ? "#374151" : "#0F2922",
                        lineHeight: 1.6,
                      }}
                    >
                      {notification.message}
                    </Typography>
                  </Box>

                  <Box sx={{ alignSelf: { xs: "flex-end", sm: "center" } }}>
                    {!notification.isRead ? (
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={
                          updatingId === notification.id ? (
                            <CircularProgress size={14} color="inherit" />
                          ) : (
                            <MarkEmailReadOutlined sx={{ fontSize: 18 }} />
                          )
                        }
                        disabled={updatingId === notification.id}
                        onClick={() => handleMarkAsRead(notification.id)}
                        sx={{
                          borderRadius: 2,
                          fontWeight: 700,
                          fontSize: "0.8rem",
                          textTransform: "none",
                          whiteSpace: "nowrap",
                          borderColor: "#E5E7EB",
                          color: "#0F2922",
                          backgroundColor: "#FFFFFF",
                          "&:hover": {
                            borderColor: "#CBD5E1",
                            backgroundColor: "#F8FAFC",
                          },
                        }}
                      >
                        Mark as Read
                      </Button>
                    ) : (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "#16A34A", px: 1 }}>
                        <CheckCircleOutlineRounded sx={{ fontSize: 18 }} />
                        <Typography variant="caption" fontWeight={700}>
                          Read
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>

                {index < notifications.length - 1 && <Divider sx={{ borderColor: "#F1F5F9" }} />}
              </Box>
            ))}
        </Card>
      </Box>
    </Box>
  );
};

export default NotificationsPage;
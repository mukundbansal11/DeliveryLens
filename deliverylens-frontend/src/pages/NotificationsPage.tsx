import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import {
  CheckCircleOutlineRounded,
  MarkEmailReadOutlined,
  NotificationsNoneRounded,
  RefreshRounded,
} from "@mui/icons-material";
import {
  useEffect,
  useState,
} from "react";

import {
  getNotificationsByUserId,
  getUnreadNotificationCount,
  markNotificationAsRead,
} from "../services/notificationService";

import type {
  Notification,
} from "../types/notificationTypes";

interface LoggedInUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
}

const NotificationsPage = () => {
  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [updatingId, setUpdatingId] =
    useState<number | null>(null);

  const [error, setError] =
    useState("");

  const storedUser =
    localStorage.getItem("user");

  const user: LoggedInUser | null =
    storedUser
      ? JSON.parse(storedUser)
      : null;

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    if (!user?.id) {
      setError(
        "Unable to identify the logged-in user."
      );

      setLoading(false);

      return;
    }

    try {
      setLoading(true);
      setError("");

      const [
        notificationsResponse,
        unreadCountResponse,
      ] = await Promise.all([
        getNotificationsByUserId(
          user.id
        ),
        getUnreadNotificationCount(
          user.id
        ),
      ]);

      setNotifications(
        notificationsResponse
      );

      setUnreadCount(
        unreadCountResponse
      );
    } catch {
      setError(
        "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead =
    async (
      notificationId: number
    ) => {
      try {
        setUpdatingId(
          notificationId
        );

        setError("");

        const updatedNotification =
          await markNotificationAsRead(
            notificationId
          );

        setNotifications(
          (currentNotifications) =>
            currentNotifications.map(
              (notification) =>
                notification.id ===
                notificationId
                  ? updatedNotification
                  : notification
            )
        );

        setUnreadCount(
          (currentCount) =>
            Math.max(
              0,
              currentCount - 1
            )
        );
      } catch {
        setError(
          "Unable to mark the notification as read."
        );
      } finally {
        setUpdatingId(null);
      }
    };

  const formatDateTime = (
    value: string
  ) => {
    return new Date(
      value
    ).toLocaleString();
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: {
            xs: "flex-start",
            sm: "center",
          },
          justifyContent:
            "space-between",
          flexDirection: {
            xs: "column",
            sm: "row",
          },
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            fontWeight={800}
          >
            Notifications
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              mt: 1,
            }}
          >
            Review important project delivery
            updates and system alerts.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={
            loading
              ? (
                <CircularProgress
                  size={18}
                />
              )
              : (
                <RefreshRounded />
              )
          }
          disabled={loading}
          onClick={
            loadNotifications
          }
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
          }}
        >
          {error}
        </Alert>
      )}

      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        spacing={3}
        sx={{
          mb: 3,
        }}
      >
        <Card
          elevation={0}
          sx={{
            flex: 1,
            borderRadius: 4,
            border:
              "1px solid #E6EAF0",
          }}
        >
          <CardContent
            sx={{
              p: 3,
            }}
          >
            <Typography
              color="text.secondary"
              fontWeight={700}
            >
              Total Notifications
            </Typography>

            <Typography
              variant="h3"
              fontWeight={900}
              sx={{
                mt: 1,
              }}
            >
              {
                notifications.length
              }
            </Typography>
          </CardContent>
        </Card>

        <Card
          elevation={0}
          sx={{
            flex: 1,
            borderRadius: 4,
            border:
              "1px solid #E6EAF0",
          }}
        >
          <CardContent
            sx={{
              p: 3,
            }}
          >
            <Typography
              color="text.secondary"
              fontWeight={700}
            >
              Unread Notifications
            </Typography>

            <Typography
              variant="h3"
              fontWeight={900}
              sx={{
                mt: 1,
              }}
            >
              {
                unreadCount
              }
            </Typography>
          </CardContent>
        </Card>
      </Stack>

      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          border:
            "1px solid #E6EAF0",
        }}
      >
        <CardContent
          sx={{
            p: 0,
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 2.5,
              display: "flex",
              alignItems:
                "center",
              gap: 1.5,
            }}
          >
            <NotificationsNoneRounded
              color="primary"
            />

            <Typography
              fontWeight={800}
            >
              Notification History
            </Typography>
          </Box>

          <Divider />

          {loading && (
            <Box
              sx={{
                display:
                  "flex",
                justifyContent:
                  "center",
                py: 7,
              }}
            >
              <CircularProgress />
            </Box>
          )}

          {!loading &&
            notifications.length ===
              0 && (
              <Box
                sx={{
                  textAlign:
                    "center",
                  py: 8,
                  px: 3,
                }}
              >
                <NotificationsNoneRounded
                  sx={{
                    fontSize: 52,
                    color:
                      "text.disabled",
                    mb: 2,
                  }}
                />

                <Typography
                  variant="h6"
                  fontWeight={800}
                >
                  No notifications yet
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{
                    mt: 1,
                  }}
                >
                  Project delivery alerts
                  and important updates
                  will appear here.
                </Typography>
              </Box>
            )}

          {!loading &&
            notifications.map(
              (notification, index) => (
                <Box
                  key={
                    notification.id
                  }
                >
                  <Box
                    sx={{
                      px: 3,
                      py: 2.5,
                      display:
                        "flex",
                      alignItems:
                        "center",
                      justifyContent:
                        "space-between",
                      gap: 3,
                      flexDirection: {
                        xs: "column",
                        sm: "row",
                      },
                      bgcolor:
                        notification.isRead
                          ? "transparent"
                          : "#F5F8FF",
                    }}
                  >
                    <Box
                      sx={{
                        flex: 1,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        sx={{
                          mb: 1,
                        }}
                      >
                        <Chip
                          size="small"
                          label={
                            notification.isRead
                              ? "Read"
                              : "Unread"
                          }
                          color={
                            notification.isRead
                              ? "default"
                              : "primary"
                          }
                          sx={{
                            fontWeight:
                              700,
                          }}
                        />

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {
                            formatDateTime(
                              notification.createdAt
                            )
                          }
                        </Typography>
                      </Stack>

                      <Typography
                        fontWeight={
                          notification.isRead
                            ? 500
                            : 700
                        }
                      >
                        {
                          notification.message
                        }
                      </Typography>
                    </Box>

                    {!notification.isRead && (
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={
                          updatingId ===
                          notification.id
                            ? (
                              <CircularProgress
                                size={16}
                              />
                            )
                            : (
                              <MarkEmailReadOutlined />
                            )
                        }
                        disabled={
                          updatingId ===
                          notification.id
                        }
                        onClick={() =>
                          handleMarkAsRead(
                            notification.id
                          )
                        }
                      >
                        Mark as Read
                      </Button>
                    )}

                    {notification.isRead && (
                      <CheckCircleOutlineRounded
                        color="success"
                      />
                    )}
                  </Box>

                  {index <
                    notifications.length -
                      1 && (
                    <Divider />
                  )}
                </Box>
              )
            )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default NotificationsPage;
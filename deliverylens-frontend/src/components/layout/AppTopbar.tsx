import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import {
  LogoutRounded,
  NotificationsOutlined,
} from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  getLoggedInUser,
  getLoggedInUserRole,
} from "../../utils/roleUtils";

import { getUnreadNotificationCount } from "../../services/notificationService";

const AppTopbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorEl, setAnchorEl] =
    useState<HTMLElement | null>(null);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const user = getLoggedInUser();
  const userRole = getLoggedInUserRole();

  const userName = user
    ? `${user.firstName} ${user.lastName}`
    : "User";

  const formattedRole = userRole
    ? userRole.replaceAll("_", " ")
    : "USER";

  const menuOpen = Boolean(anchorEl);

  useEffect(() => {
    const loadUnreadNotificationCount =
      async () => {
        if (!user?.id) {
          setUnreadCount(0);
          return;
        }

        try {
          const count =
            await getUnreadNotificationCount(
              user.id
            );

          setUnreadCount(count);
        } catch {
          setUnreadCount(0);
        }
      };

    loadUnreadNotificationCount();
  }, [location.pathname, user?.id]);

  const handleProfileClick = (
    event: React.MouseEvent<HTMLElement>
  ) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    handleMenuClose();

    navigate("/", {
      replace: true,
    });
  };

  return (
    <Box
      sx={{
        height: 72,
        bgcolor: "#FBFBF9",
        borderBottom:
          "1px solid #E6E6E1",
        display: "flex",
        alignItems: "center",
        justifyContent:
          "space-between",
        px: 4,
      }}
    >
      <Box>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            color: "#15171B",
            fontFamily:
              "'Fraunces', serif",
            fontSize: 19,
          }}
        >
          Project Delivery Workspace
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: "#5B5F68",
            fontSize: 13,
            mt: 0.2,
          }}
        >
          Monitor projects, delivery
          health, risks and assigned
          work
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <IconButton
          onClick={() =>
            navigate("/notifications")
          }
          aria-label={
            unreadCount > 0
              ? `${unreadCount} unread notifications`
              : "Notifications"
          }
          sx={{
            color: "#5B5F68",
            position: "relative",

            "&:hover": {
              bgcolor:
                "rgba(22, 51, 46, 0.05)",
            },
          }}
        >
          <Badge
            variant="dot"
            invisible={
              unreadCount === 0
            }
            overlap="circular"
            sx={{
              "& .MuiBadge-badge": {
                backgroundColor:
                  "#2E7D5B",
                width: 9,
                height: 9,
                minWidth: 9,
                borderRadius: "50%",
                border:
                  "2px solid #FBFBF9",
                top: 5,
                right: 5,
                boxShadow:
                  "0 0 0 1px rgba(22, 51, 46, 0.12)",
              },
            }}
          >
            <NotificationsOutlined />
          </Badge>
        </IconButton>

        <Button
          onClick={
            handleProfileClick
          }
          sx={{
            minWidth: 0,
            px: 1,
            py: 0.75,
            borderRadius: 2,
            textTransform: "none",
            color: "#15171B",

            "&:hover": {
              bgcolor:
                "rgba(22, 51, 46, 0.05)",
            },
          }}
        >
          <Avatar
            sx={{
              width: 38,
              height: 38,
              bgcolor: "#16332E",
              color: "#F3F6F4",
              fontWeight: 700,
              fontSize: 15,
              mr: 1.25,
            }}
          >
            {userName
              .charAt(0)
              .toUpperCase()}
          </Avatar>

          <Box
            sx={{
              textAlign: "left",
              mr: 0.5,
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                color: "#15171B",
                lineHeight: 1.2,
              }}
            >
              {userName}
            </Typography>

            <Typography
              variant="caption"
              sx={{
                color: "#5B5F68",
                fontSize: 11,
                fontWeight: 500,
              }}
            >
              {formattedRole}
            </Typography>
          </Box>
        </Button>

        <Menu
          anchorEl={anchorEl}
          open={menuOpen}
          onClose={
            handleMenuClose
          }
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
          slotProps={{
            paper: {
              sx: {
                width: 260,
                mt: 1,
                borderRadius: 2.5,
                border:
                  "1px solid #E6E6E1",
                boxShadow:
                  "0 12px 30px rgba(21, 23, 27, 0.08)",
                overflow:
                  "hidden",
                bgcolor:
                  "#FFFFFF",
              },
            },
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 2,
            }}
          >
            <Box
              sx={{
                display:
                  "flex",
                alignItems:
                  "center",
                gap: 1.25,
              }}
            >
              <Avatar
                sx={{
                  width: 42,
                  height: 42,
                  bgcolor:
                    "#16332E",
                  color:
                    "#F3F6F4",
                  fontWeight:
                    700,
                }}
              >
                {userName
                  .charAt(0)
                  .toUpperCase()}
              </Avatar>

              <Box
                sx={{
                  minWidth: 0,
                }}
              >
                <Typography
                  sx={{
                    fontWeight: 700,
                    color:
                      "#15171B",
                    fontSize: 14,
                  }}
                  noWrap
                >
                  {userName}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color:
                      "#5B5F68",
                    fontSize: 12,
                  }}
                  noWrap
                >
                  {user?.email ||
                    "No email available"}
                </Typography>
              </Box>
            </Box>

            <Typography
              variant="caption"
              sx={{
                display:
                  "inline-block",
                mt: 1.5,
                px: 1,
                py: 0.3,
                borderRadius: 1,
                color:
                  "#16332E",
                bgcolor:
                  "rgba(22, 51, 46, 0.08)",
                fontWeight:
                  700,
                fontSize: 11,
                letterSpacing:
                  "0.5px",
              }}
            >
              {formattedRole}
            </Typography>
          </Box>

          <Divider
            sx={{
              borderColor:
                "#E6E6E1",
            }}
          />

          <MenuItem
            onClick={
              handleLogout
            }
            sx={{
              py: 1.25,
              color:
                "#D32F2F",
              fontWeight:
                600,
              fontSize: 14,

              "&:hover": {
                bgcolor:
                  "#FFEBEE",
              },
            }}
          >
            <LogoutRounded
              fontSize="small"
              sx={{
                mr: 1.25,
              }}
            />

            Logout
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};

export default AppTopbar;
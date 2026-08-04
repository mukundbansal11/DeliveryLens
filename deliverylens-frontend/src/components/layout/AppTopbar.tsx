import {
  Avatar,
  Box,
  IconButton,
  Typography,
} from "@mui/material";
import {
  NotificationsOutlined,
} from "@mui/icons-material";

const AppTopbar = () => {
  const userName =
    localStorage.getItem("userName") || "User";

  const userRole =
    localStorage.getItem("userRole") || "TEAM_MEMBER";

  return (
    <Box
      sx={{
        height: 72,
        bgcolor: "#FFFFFF",
        borderBottom:
          "1px solid #E4E7EC",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: 4,
      }}
    >
      <Box>
        <Typography
          variant="h6"
          fontWeight={700}
        >
          Project Delivery Workspace
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
        >
          Monitor projects, delivery health,
          risks and assigned work
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <IconButton>
          <NotificationsOutlined />
        </IconButton>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
          }}
        >
          <Avatar
            sx={{
              bgcolor: "#2563EB",
            }}
          >
            {userName
              .charAt(0)
              .toUpperCase()}
          </Avatar>

          <Box>
            <Typography
              variant="body2"
              fontWeight={700}
            >
              {userName}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              {userRole}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AppTopbar;
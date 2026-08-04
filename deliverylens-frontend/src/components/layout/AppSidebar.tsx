import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import {
  DashboardOutlined,
  FolderOutlined,
  AssignmentOutlined,
  MonitorHeartOutlined,
  AutoAwesomeOutlined,
  NotificationsOutlined,
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";

const drawerWidth = 260;

const menuItems = [
  {
    label: "Dashboard",
    icon: <DashboardOutlined />,
    path: "/dashboard",
  },
  {
    label: "Projects",
    icon: <FolderOutlined />,
    path: "/projects",
  },
  {
    label: "My Work",
    icon: <AssignmentOutlined />,
    path: "/my-work",
  },
  {
    label: "Health & Risks",
    icon: <MonitorHeartOutlined />,
    path: "/health-risks",
  },
  {
    label: "AI Insights",
    icon: <AutoAwesomeOutlined />,
    path: "/ai-insights",
  },
  {
    label: "Notifications",
    icon: <NotificationsOutlined />,
    path: "/notifications",
  },
];

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Box
      sx={{
        width: drawerWidth,
        minHeight: "100vh",
        position: "fixed",
        left: 0,
        top: 0,
        bgcolor: "#101828",
        color: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid #263247",
      }}
    >
      <Box
        sx={{
          px: 3,
          py: 3,
        }}
      >
        <Typography
          variant="h5"
          fontWeight={800}
          sx={{
            letterSpacing: "-0.5px",
          }}
        >
          DeliveryLens
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: "#98A2B3",
            mt: 0.5,
          }}
        >
          Delivery Intelligence
        </Typography>
      </Box>

      <Divider
        sx={{
          borderColor: "#263247",
        }}
      />

      <List
        sx={{
          px: 1.5,
          py: 2,
        }}
      >
        {menuItems.map((item) => {
          const selected =
            location.pathname === item.path;

          return (
            <ListItemButton
              key={item.label}
              selected={selected}
              onClick={() =>
                navigate(item.path)
              }
              sx={{
                borderRadius: 2,
                mb: 0.75,
                py: 1.25,

                "&.Mui-selected": {
                  bgcolor: "#2563EB",
                },

                "&.Mui-selected:hover": {
                  bgcolor: "#2563EB",
                },

                "&:hover": {
                  bgcolor: "#1D2939",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: selected
                    ? "#FFFFFF"
                    : "#98A2B3",
                  minWidth: 42,
                }}
              >
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontWeight: selected
                    ? 700
                    : 500,
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box
        sx={{
          mt: "auto",
          p: 2,
        }}
      >
        <Box
          sx={{
            bgcolor: "#1D2939",
            borderRadius: 2,
            p: 2,
          }}
        >
          <Typography
            variant="body2"
            fontWeight={700}
          >
            DeliveryLens V1
          </Typography>

          <Typography
            variant="caption"
            sx={{
              color: "#98A2B3",
            }}
          >
            Project Delivery Platform
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default AppSidebar;
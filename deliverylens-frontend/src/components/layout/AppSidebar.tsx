import { Box, Divider, List, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material";
import { DashboardOutlined, FolderOutlined, AssignmentOutlined, MonitorHeartOutlined, AutoAwesomeOutlined, NotificationsOutlined } from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import { getLoggedInUserRole, type UserRole } from "../../utils/roleUtils";

const drawerWidth = 260;

interface MenuItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  allowedRoles: UserRole[];
}

const menuItems: MenuItem[] = [
  { label: "Dashboard", icon: <DashboardOutlined />, path: "/dashboard", allowedRoles: ["PROJECT_MANAGER", "TEAM_LEAD", "TEAM_MEMBER"] },
  { label: "Projects", icon: <FolderOutlined />, path: "/projects", allowedRoles: ["PROJECT_MANAGER", "TEAM_LEAD", "TEAM_MEMBER"] },
  { label: "My Work", icon: <AssignmentOutlined />, path: "/my-work", allowedRoles: ["TEAM_MEMBER"] },
  { label: "Health & Risks", icon: <MonitorHeartOutlined />, path: "/health-risks", allowedRoles: ["PROJECT_MANAGER", "TEAM_LEAD"] },
  { label: "AI Insights", icon: <AutoAwesomeOutlined />, path: "/ai-insights", allowedRoles: ["PROJECT_MANAGER", "TEAM_LEAD"] },
  { label: "Notifications", icon: <NotificationsOutlined />, path: "/notifications", allowedRoles: ["PROJECT_MANAGER", "TEAM_LEAD", "TEAM_MEMBER"] },
];

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const userRole = getLoggedInUserRole();
  const visibleMenuItems = menuItems.filter((item) => userRole !== null && item.allowedRoles.includes(userRole));

  return (
    <Box sx={{ width: drawerWidth, minHeight: "100vh", position: "fixed", left: 0, top: 0, bgcolor: "#FBFBF9", color: "#15171B", display: "flex", flexDirection: "column", borderRight: "1px solid #E6E6E1" }}>
      <Box sx={{ px: 3, py: 2.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: "-0.5px", fontFamily: "'Fraunces', serif", color: "#16332E" }}>
          DeliveryLens
        </Typography>
        <Typography variant="body2" sx={{ color: "#5B5F68", mt: 0.2, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.5px", textTransform: "uppercase" }}>
          Delivery Intelligence
        </Typography>
      </Box>

      <Divider sx={{ borderColor: "#E6E6E1" }} />

      <List sx={{ px: 1.5, py: 2 }}>
        {visibleMenuItems.map((item) => {
          const selected = location.pathname === item.path;

          return (
            <ListItemButton
              key={item.label}
              selected={selected}
              onClick={() => navigate(item.path)}
              sx={{
                borderRadius: 2, mb: 0.75, py: 1, px: 2,
                "&.Mui-selected": { bgcolor: "#16332E", color: "#F3F6F4" },
                "&.Mui-selected:hover": { bgcolor: "#16332E" },
                "&:hover": { bgcolor: "rgba(22, 51, 46, 0.05)", color: "#15171B" },
              }}
            >
              <ListItemIcon sx={{ color: selected ? "#F3F6F4" : "#5B5F68", minWidth: 38, "& .MuiSvgIcon-root": { fontSize: 20 } }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: {
                    sx: {
                      fontWeight: selected ? 700 : 500,
                      fontSize: 14,
                      fontFamily: "'Inter', sans-serif",
                    },
                  },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ mt: "auto", p: 2 }}>
        <Box sx={{ bgcolor: "#F3F3EE", borderRadius: 2, p: 2, border: "1px solid #E6E6E1" }}>
          <Typography variant="body2" sx={{ fontWeight: 700, color: "#16332E", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>
            DeliveryLens V1.0
          </Typography>
          <Typography variant="caption" sx={{ color: "#5B5F68", fontSize: 11 }}>
            Project Delivery Platform
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default AppSidebar;
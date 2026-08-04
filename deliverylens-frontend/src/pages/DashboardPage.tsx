import { Box, Typography } from "@mui/material";
import { getLoggedInUser, getLoggedInUserRole } from "../utils/roleUtils";

const DashboardPage = () => {
  const user = getLoggedInUser();
  const userRole = getLoggedInUserRole();
  const formattedRole = userRole ? userRole.replaceAll("_", " ") : "USER";

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", pt: 1, px: 1 }}>
      <Box sx={{ bgcolor: "#FBFBF9", p: 4, borderRadius: 3, border: "1px solid #E6E6E1", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: "'Fraunces', serif", color: "#15171B", mb: 1 }}>
          Welcome back, {user?.firstName || "User"}! 👋
        </Typography>

        <Typography variant="body1" sx={{ color: "#5B5F68", fontFamily: "'Inter', sans-serif", fontSize: 15 }}>
          Here is your project delivery workspace overview for <strong>{formattedRole}</strong>.
        </Typography>
      </Box>
    </Box>
  );
};

export default DashboardPage;
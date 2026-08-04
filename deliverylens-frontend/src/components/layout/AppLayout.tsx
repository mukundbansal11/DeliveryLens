import { Box } from "@mui/material";
import type { ReactNode } from "react";

import AppSidebar from "./AppSidebar";
import AppTopbar from "./AppTopbar";

const drawerWidth = 260;

interface AppLayoutProps {
  children: ReactNode;
}

const AppLayout = ({
  children,
}: AppLayoutProps) => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F8FAFC",
      }}
    >
      <AppSidebar />

      <Box
        sx={{
          ml: `${drawerWidth}px`,
          minHeight: "100vh",
        }}
      >
        <AppTopbar />

        <Box
          component="main"
          sx={{
            p: 4,
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default AppLayout;
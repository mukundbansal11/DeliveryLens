import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Grid,
  Typography,
} from "@mui/material";
import {
  FolderOpenRounded,
  LogoutRounded,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

interface LoggedInUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
}

const DashboardPage = () => {
  const navigate = useNavigate();

  const storedUser =
    localStorage.getItem("user");

  const user: LoggedInUser | null =
    storedUser
      ? JSON.parse(storedUser)
      : null;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: {
          xs: 2,
          sm: 4,
        },
        background:
          "linear-gradient(145deg, #F5F7FB 0%, #EEF2FF 100%)",
      }}
    >
      <Box
        sx={{
          maxWidth: 1100,
          mx: "auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 4,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            fontWeight={800}
          >
            DeliveryLens
          </Typography>

          <Typography
            color="text.secondary"
          >
            Project Delivery Intelligence Platform
          </Typography>
        </Box>

        <Button
          variant="outlined"
          color="error"
          startIcon={<LogoutRounded />}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>

      <Card
        elevation={0}
        sx={{
          maxWidth: 1100,
          mx: "auto",
          borderRadius: 4,
          border: "1px solid #E6EAF0",
        }}
      >
        <CardContent
          sx={{
            p: {
              xs: 3,
              sm: 5,
            },
          }}
        >
          <Typography
            variant="h3"
            fontWeight={800}
            sx={{
              mb: 1,
            }}
          >
            Welcome back,{" "}
            {user?.firstName || "User"}!
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              mb: 4,
              fontSize: 17,
            }}
          >
            Your project delivery workspace
            is ready.
          </Typography>

          <Box
            sx={{
              p: 3,
              borderRadius: 3,
              backgroundColor: "#F8FAFC",
            }}
          >
            <Typography
              fontWeight={700}
              sx={{
                mb: 1,
              }}
            >
              Logged-in user
            </Typography>

            <Typography>
              Name:{" "}
              {user?.firstName}{" "}
              {user?.lastName}
            </Typography>

            <Typography>
              Email: {user?.email}
            </Typography>

            <Typography>
              Role:{" "}
              {user?.role
                ?.replaceAll("_", " ")}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      <Box sx={{ maxWidth: 1100, mx: "auto", mt: 3 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Card
              elevation={0}
              sx={{ borderRadius: 4, border: "1px solid #E6EAF0" }}
            >
              <CardActionArea
                onClick={() => navigate("/projects")}
                sx={{ p: 1 }}
              >
                <CardContent
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <FolderOpenRounded
                    sx={{ fontSize: 32, color: "primary.main" }}
                  />
                  <Box>
                    <Typography fontWeight={800}>Projects</Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      Manage projects, tasks, milestones,
                      dependencies, blockers and the critical
                      path.
                    </Typography>
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default DashboardPage;
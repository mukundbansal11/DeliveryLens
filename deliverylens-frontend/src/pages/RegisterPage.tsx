import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowBackRounded,
  ArrowForwardRounded,
  BadgeOutlined,
  EmailOutlined,
  LockOutlined,
  PersonOutlineRounded,
} from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";

const RegisterPage = () => {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleRegister = async (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  if (
    !firstName ||
    !lastName ||
    !email ||
    !password ||
    !role
  ) {
    setErrorMessage(
      "Please complete all required fields."
    );
    return;
  }

  try {
    setErrorMessage("");
    setLoading(true);

    await registerUser({
      firstName,
      lastName,
      email,
      password,
      role,
    });

    navigate("/");
  } catch (error) {
    if (error instanceof Error) {
      setErrorMessage(error.message);
    } else {
      setErrorMessage(
        "Unable to create the account."
      );
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: 4,
        background:
          "linear-gradient(145deg, #F5F7FB 0%, #EEF2FF 100%)",
      }}
    >
      <Card
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 680,
          border: "1px solid #E6EAF0",
          borderRadius: 5,
          boxShadow:
            "0 24px 70px rgba(15, 23, 42, 0.09)",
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
          <Button
            component={RouterLink}
            to="/"
            startIcon={<ArrowBackRounded />}
            sx={{
              mb: 3,
              px: 0,
            }}
          >
            Back to sign in
          </Button>

          <Typography
            variant="h3"
            sx={{
              fontSize: {
                xs: 30,
                sm: 36,
              },
              mb: 1,
            }}
          >
            Create your account
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              mb: 4,
              fontSize: 15.5,
            }}
          >
            Join DeliveryLens and manage project
            delivery with better visibility.
          </Typography>

          {errorMessage && (
            <Alert
              severity="error"
              sx={{
                mb: 3,
                borderRadius: 2.5,
              }}
            >
              {errorMessage}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleRegister}
          >
            <Stack spacing={2.5}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "1fr 1fr",
                  },
                  gap: 2.5,
                }}
              >
                <TextField
                  label="First name"
                  value={firstName}
                  onChange={(event) =>
                    setFirstName(
                      event.target.value
                    )
                  }
                  InputProps={{
                    startAdornment: (
                      <PersonOutlineRounded
                        color="action"
                        sx={{
                          mr: 1,
                        }}
                      />
                    ),
                  }}
                />

                <TextField
                  label="Last name"
                  value={lastName}
                  onChange={(event) =>
                    setLastName(
                      event.target.value
                    )
                  }
                />
              </Box>

              <TextField
                label="Work email"
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="name@company.com"
                InputProps={{
                  startAdornment: (
                    <EmailOutlined
                      color="action"
                      sx={{
                        mr: 1,
                      }}
                    />
                  ),
                }}
              />

              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value
                  )
                }
                helperText="Use at least 8 characters."
                InputProps={{
                  startAdornment: (
                    <LockOutlined
                      color="action"
                      sx={{
                        mr: 1,
                      }}
                    />
                  ),
                }}
              />

              <FormControl fullWidth>
                <InputLabel>
                  Select your role
                </InputLabel>

                <Select
                  value={role}
                  label="Select your role"
                  onChange={(event) =>
                    setRole(
                      event.target.value
                    )
                  }
                  startAdornment={
                    <BadgeOutlined
                      color="action"
                      sx={{
                        mr: 1,
                      }}
                    />
                  }
                >
                  <MenuItem
                    value="PROJECT_MANAGER"
                  >
                    Project Manager
                  </MenuItem>

                  <MenuItem
                    value="TEAM_LEAD"
                  >
                    Team Lead
                  </MenuItem>

                  <MenuItem
                    value="TEAM_MEMBER"
                  >
                    Team Member
                  </MenuItem>
                </Select>
              </FormControl>

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                endIcon={
                  loading ? (
                    <CircularProgress
                      size={19}
                      color="inherit"
                    />
                  ) : (
                    <ArrowForwardRounded />
                  )
                }
                sx={{
                  minHeight: 52,
                  mt: 1,
                  background:
                    "linear-gradient(135deg, #2563EB, #6D28D9)",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #1D4ED8, #5B21B6)",
                  },
                }}
              >
                {loading
                  ? "Creating account..."
                  : "Create account"}
              </Button>
            </Stack>
          </Box>

          <Typography
            align="center"
            color="text.secondary"
            sx={{
              mt: 3.5,
              fontSize: 14.5,
            }}
          >
            Already have an account?{" "}
            <Button
              component={RouterLink}
              to="/"
              sx={{
                p: 0,
                minWidth: "auto",
                verticalAlign: "baseline",
              }}
            >
              Sign in
            </Button>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RegisterPage;
import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowForwardRounded,
  CheckCircleRounded,
  EmailOutlined,
  LockOutlined,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";

const LoginPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (
  event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  if (!email || !password) {
    setErrorMessage(
      "Please enter your email and password."
    );
    return;
  }

  try {
    setErrorMessage("");
    setLoading(true);

    const loginResponse = await loginUser({
      email,
      password,
    });

    localStorage.setItem(
      "token",
      loginResponse.token
    );

    localStorage.setItem(
      "user",
      JSON.stringify(loginResponse.user)
    );

    navigate("/dashboard");
  } catch (error) {
    if (error instanceof Error) {
      setErrorMessage(error.message);
    } else {
      setErrorMessage(
        "Unable to sign in. Please try again."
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
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          md: "1.05fr 0.95fr",
        },
        backgroundColor: "background.default",
      }}
    >
      <Box
        sx={{
          display: {
            xs: "none",
            md: "flex",
          },
          flexDirection: "column",
          justifyContent: "space-between",
          p: {
            md: 5,
            lg: 7,
          },
          color: "#FFFFFF",
          background:
            "linear-gradient(145deg, #172554 0%, #1D4ED8 52%, #7C3AED 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: 340,
            height: 340,
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.08)",
            top: -120,
            right: -100,
          }}
        />

        <Box
          sx={{
            position: "absolute",
            width: 260,
            height: 260,
            borderRadius: "50%",
            border: "50px solid rgba(255,255,255,0.05)",
            bottom: -100,
            left: -100,
          }}
        />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            position: "relative",
          }}
        >
          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 3,
              display: "grid",
              placeItems: "center",
              backgroundColor: "rgba(255,255,255,0.16)",
              border: "1px solid rgba(255,255,255,0.2)",
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            D
          </Box>

          <Typography
            variant="h5"
            fontWeight={800}
          >
            DeliveryLens
          </Typography>
        </Box>

        <Box
          sx={{
            maxWidth: 580,
            position: "relative",
          }}
        >
          <Typography
            sx={{
              mb: 2,
              color: "rgba(255,255,255,0.72)",
              fontWeight: 700,
              letterSpacing: 1.4,
              textTransform: "uppercase",
              fontSize: 13,
            }}
          >
            Project Delivery Intelligence
          </Typography>

          <Typography
            sx={{
              fontSize: {
                md: 42,
                lg: 54,
              },
              lineHeight: 1.08,
              fontWeight: 800,
              letterSpacing: -1.5,
              mb: 3,
            }}
          >
            See delivery risks before they become delays.
          </Typography>

          <Typography
            sx={{
              maxWidth: 500,
              color: "rgba(255,255,255,0.76)",
              fontSize: 17,
              lineHeight: 1.7,
              mb: 4,
            }}
          >
            Track project health, understand delivery impact, and make
            confident decisions with one intelligent workspace.
          </Typography>

          <Stack spacing={1.6}>
            {[
              "Real-time project health visibility",
              "Early risk and delay identification",
              "Actionable delivery insights",
            ].map((feature) => (
              <Box
                key={feature}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.3,
                }}
              >
                <CheckCircleRounded
                  sx={{
                    fontSize: 21,
                    color: "#BFDBFE",
                  }}
                />

                <Typography
                  sx={{
                    fontWeight: 600,
                    color: "rgba(255,255,255,0.9)",
                  }}
                >
                  {feature}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>

        <Typography
          sx={{
            color: "rgba(255,255,255,0.48)",
            fontSize: 13,
            position: "relative",
          }}
        >
          © 2026 DeliveryLens. Project delivery, made visible.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: {
            xs: 2,
            sm: 4,
          },
          py: 4,
        }}
      >
        <Card
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 470,
            border: "1px solid #E6EAF0",
            borderRadius: 5,
            boxShadow: "0 24px 70px rgba(15, 23, 42, 0.08)",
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
            <Box
              sx={{
                display: {
                  xs: "flex",
                  md: "none",
                },
                alignItems: "center",
                gap: 1.2,
                mb: 5,
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2.5,
                  display: "grid",
                  placeItems: "center",
                  color: "#FFFFFF",
                  background:
                    "linear-gradient(135deg, #2563EB, #7C3AED)",
                  fontWeight: 800,
                }}
              >
                D
              </Box>

              <Typography
                variant="h6"
                fontWeight={800}
              >
                DeliveryLens
              </Typography>
            </Box>

            <Typography
              variant="h3"
              sx={{
                fontSize: {
                  xs: 30,
                  sm: 36,
                },
                mb: 1.2,
              }}
            >
              Welcome back
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                mb: 4,
                fontSize: 15.5,
              }}
            >
              Sign in to access your project delivery workspace.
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
              onSubmit={handleLogin}
            >
              <Stack spacing={2.5}>
                <TextField
                  label="Work email"
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="name@company.com"
                  autoComplete="email"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlined
                          color="action"
                        />
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  label="Password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlined
                          color="action"
                        />
                      </InputAdornment>
                    ),

                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowPassword(
                              !showPassword
                            )
                          }
                          edge="end"
                        >
                          {showPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    mt: -0.5,
                  }}
                >
                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    sx={{
                      fontWeight: 700,
                      fontSize: 14,
                    }}
                  >
                    Forgot password?
                  </Link>
                </Box>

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
                    mt: 0.5,
                    background:
                      "linear-gradient(135deg, #2563EB, #6D28D9)",
                    "&:hover": {
                      background:
                        "linear-gradient(135deg, #1D4ED8, #5B21B6)",
                    },
                  }}
                >
                  {loading
                    ? "Signing in..."
                    : "Sign in"}
                </Button>
              </Stack>
            </Box>

            <Typography
              align="center"
              color="text.secondary"
              sx={{
                mt: 4,
                fontSize: 14.5,
              }}
            >
              New to DeliveryLens?{" "}
              <Link
                component={RouterLink}
                to="/register"
                underline="hover"
                fontWeight={800}
              >
                Create an account
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default LoginPage;
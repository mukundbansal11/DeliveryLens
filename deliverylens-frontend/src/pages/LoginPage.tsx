import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  EmailOutlined,
  LockOutlined,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";

/**
 * Fonts used: Fraunces (display/serif), Inter (body), IBM Plex Mono (data/labels).
 * Add this to your public/index.html <head> if not already present:
 *
 * <link rel="preconnect" href="https://fonts.googleapis.com" />
 * <link
 * href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
 * rel="stylesheet"
 * />
 */

const tokens = {
  bg: "#FBFBF9",
  border: "#E6E6E1",
  borderStrong: "#D7D7D0",
  ink: "#15171B",
  inkSoft: "#5B5F68",
  inkMuted: "#93968E",
  accent: "#16332E",
  accentHover: "#0E211D",
  fDisplay: "'Fraunces', serif",
  fBody: "'Inter', sans-serif",
  fMono: "'IBM Plex Mono', monospace",
};

const CornerMark: React.FC<{ pos: "tl" | "br" }> = ({ pos }) => (
  <Box
    sx={{
      position: "absolute",
      width: 26,
      height: 26,
      ...(pos === "tl"
        ? { top: 32, left: 32, borderTop: "1px solid rgba(243,246,244,0.35)", borderLeft: "1px solid rgba(243,246,244,0.35)" }
        : { bottom: 32, right: 32, borderBottom: "1px solid rgba(243,246,244,0.35)", borderRight: "1px solid rgba(243,246,244,0.35)" }),
    }}
  />
);

const LoginPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email || !password) {
      setErrorMessage("Please enter your email and password.");
      return;
    }

    try {
      setErrorMessage("");
      setLoading(true);

      const loginResponse = await loginUser({ email, password });

      localStorage.setItem("token", loginResponse.token);
      localStorage.setItem("user", JSON.stringify(loginResponse.user));

      navigate("/dashboard");
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Unable to sign in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const textFieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "6px",
      backgroundColor: "#FFFFFF",
      "& fieldset": { borderColor: tokens.border },
      "&:hover fieldset": { borderColor: tokens.borderStrong },
      "&.Mui-focused fieldset": { borderColor: tokens.accent, borderWidth: "1.3px" },
    },
    "& .MuiInputLabel-root.Mui-focused": { color: tokens.accent },
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        height: "100vh",
        overflow: "hidden",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1.05fr 0.95fr" },
        backgroundColor: tokens.bg,
        fontFamily: tokens.fBody,
      }}
    >
      {/* LEFT — BRAND PANEL */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justify: "space-between",
          p: { md: 6, lg: 8 },
          color: "#F3F6F4",
          backgroundColor: tokens.accent,
          backgroundImage: "radial-gradient(at 15% 10%, rgba(255,255,255,0.05) 0%, transparent 55%)",
          position: "relative",
          overflowY: "auto",
          scrollbarWidth: "none", /* Firefox */
          "&::-webkit-scrollbar": { display: "none" }, /* Chrome, Safari, Edge */
        }}
      >
        <CornerMark pos="tl" />
        <CornerMark pos="br" />

        {/* Brand mark */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, position: "relative", zIndex: 2 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              border: "1.3px solid rgba(243, 246, 244, 0.5)",
              display: "grid",
              placeItems: "center",
              fontFamily: tokens.fDisplay,
              fontWeight: 600,
              fontSize: 16,
            }}
          >
            D
          </Box>
          <Box>
            <Typography sx={{ fontFamily: tokens.fDisplay, fontWeight: 600, fontSize: 18, letterSpacing: "-0.2px", lineHeight: 1.1 }}>
              DeliveryLens
            </Typography>
            <Typography sx={{ fontFamily: tokens.fMono, fontSize: 9, letterSpacing: "1.2px", color: "#9FB3AC", textTransform: "uppercase", mt: "2px" }}>
              Delivery intelligence
            </Typography>
          </Box>
        </Box>

        {/* Core message */}
        <Box sx={{ maxWidth: 440, position: "relative", zIndex: 2 }}>
          <Typography
            sx={{
              fontFamily: tokens.fMono,
              fontSize: 11,
              letterSpacing: "1.6px",
              color: "#9FB3AC",
              textTransform: "uppercase",
              mb: 2.5,
            }}
          >
            Critical path — live trace
          </Typography>

          <Typography
            sx={{
              fontFamily: tokens.fDisplay,
              fontWeight: 600,
              fontSize: { md: 30, lg: 36 },
              lineHeight: 1.22,
              letterSpacing: "-0.7px",
              mb: 2.25,
              color: "#F3F6F4",
            }}
          >
            Every delay traced to
            <br />
            what it actually{" "}
            <Box component="em" sx={{ fontStyle: "italic", fontWeight: 500 }}>
              threatens.
            </Box>
          </Typography>

          <Typography sx={{ color: "#B9C7C2", fontSize: 15, lineHeight: 1.7, mb: 4.5 }}>
            Health scores, risk rankings, and impact figures — produced by deterministic Java logic
            you can explain line by line, not a black box.
          </Typography>

          {/* Dependency trace diagram */}
          <Box
            sx={{
              border: "1px solid rgba(243,246,244,0.14)",
              borderRadius: "8px",
              backgroundColor: "rgba(243,246,244,0.03)",
              p: 2.5,
              mb: 4,
            }}
          >
            <svg viewBox="0 0 380 110" width="100%" height="auto" style={{ fontFamily: tokens.fMono }}>
              <line x1="20" y1="30" x2="90" y2="30" stroke="rgba(243,246,244,0.25)" strokeWidth={1.2} />
              <line x1="90" y1="30" x2="160" y2="30" stroke="rgba(243,246,244,0.25)" strokeWidth={1.2} />
              <line x1="160" y1="30" x2="230" y2="75" stroke="#D4A73B" strokeWidth={1.2} opacity={0.7} />
              <line x1="160" y1="30" x2="230" y2="95" stroke="#D4A73B" strokeWidth={1.2} opacity={0.4} />

              <circle cx="20" cy="30" r="5" fill={tokens.accent} stroke="rgba(243,246,244,0.4)" strokeWidth={1.4} />
              <circle cx="90" cy="30" r="5" fill={tokens.accent} stroke="rgba(243,246,244,0.4)" strokeWidth={1.4} />
              <circle cx="160" cy="30" r="6" fill={tokens.accent} stroke="#C4574A" strokeWidth={1.8} />
              <text x="160" y="16" textAnchor="middle" fontSize="9" fill="#C4574A">TASK-021 · +3d</text>

              <circle cx="230" cy="75" r="5" fill={tokens.accent} stroke="#D4A73B" strokeWidth={1.6} />
              <text x="244" y="72" textAnchor="start" fontSize="9" fill="#D4A73B">TASK-022</text>

              <circle cx="230" cy="95" r="5" fill={tokens.accent} stroke="#D4A73B" strokeWidth={1.6} opacity={0.7} />
              <text x="244" y="98" textAnchor="start" fontSize="9" fill="#D4A73B" opacity={0.85}>TASK-029</text>

              <circle r="2.6" fill="#D4A73B">
                <animateMotion dur="2.6s" repeatCount="indefinite" path="M160,30 L230,75" />
              </circle>
              <circle r="2.6" fill="#D4A73B" opacity={0.6}>
                <animateMotion dur="3s" repeatCount="indefinite" path="M160,30 L230,95" />
              </circle>
            </svg>
          </Box>

          {/* Readout row */}
          <Stack direction="row" sx={{ borderTop: "1px solid rgba(243,246,244,0.14)", pb: 3 }}>
            {[
              { val: "<1.2s", label: "risk score refresh" },
              { val: "6", label: "decoupled services" },
              { val: "3-hop", label: "dependency tracing" },
            ].map((r, i) => (
              <Box key={i} sx={{ flex: 1, pt: 2, borderRight: i < 2 ? "1px solid rgba(243,246,244,0.14)" : "none" }}>
                <Typography sx={{ fontFamily: tokens.fMono, fontSize: 16.5, fontWeight: 500, color: "#F3F6F4" }}>
                  {r.val}
                </Typography>
                <Typography sx={{ fontFamily: tokens.fMono, fontSize: 10.5, color: "#9FB3AC", mt: 0.5 }}>
                  {r.label}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>

        <Typography sx={{ color: "#7C8D87", fontSize: 12.5, position: "relative", zIndex: 2, mt: "auto", pt: 3, borderTop: "1px solid rgba(243,246,244,0.1)" }}>
          © 2026 DeliveryLens Inc. Project delivery, made visible.
        </Typography>
      </Box>

      {/* RIGHT — FORM PANEL */}
      <Box 
        sx={{ 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center", 
          px: { xs: 2.5, sm: 4 }, 
          py: 4, 
          overflowY: "auto",
          scrollbarWidth: "none", /* Firefox */
          "&::-webkit-scrollbar": { display: "none" }, /* Chrome, Safari, Edge */
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 400 }}>
          {/* Mobile header */}
          <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 1.2, mb: 4 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                border: `1.3px solid ${tokens.accent}`,
                display: "grid",
                placeItems: "center",
                color: tokens.accent,
                fontFamily: tokens.fDisplay,
                fontWeight: 600,
              }}
            >
              D
            </Box>
            <Typography sx={{ fontFamily: tokens.fDisplay, fontWeight: 600, fontSize: 17 }}>
              DeliveryLens
            </Typography>
          </Box>

          <Typography sx={{ fontFamily: tokens.fMono, fontSize: 11, letterSpacing: "1.6px", color: tokens.accent, textTransform: "uppercase", mb: 1.5 }}>
            Sign in
          </Typography>

          <Typography
            sx={{
              fontFamily: tokens.fDisplay,
              fontSize: { xs: 27, sm: 31 },
              fontWeight: 600,
              letterSpacing: "-0.6px",
              color: tokens.ink,
              mb: 0.9,
            }}
          >
            Welcome back
          </Typography>

          <Typography sx={{ color: tokens.inkSoft, mb: 4, fontSize: 14.5 }}>
            Sign in to access your project delivery workspace.
          </Typography>

          {errorMessage && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: "6px" }}>
              {errorMessage}
            </Alert>
          )}

          <Box component="form" onSubmit={handleLogin}>
            <Stack spacing={2.5}>
              <TextField
                label="Work email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="m@company.com"
                autoComplete="email"
                fullWidth
                sx={textFieldSx}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlined sx={{ color: tokens.inkMuted, fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                fullWidth
                sx={textFieldSx}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlined sx={{ color: tokens.inkMuted, fontSize: 20 }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                          {showPassword ? (
                            <VisibilityOff sx={{ fontSize: 20, color: tokens.inkMuted }} />
                          ) : (
                            <Visibility sx={{ fontSize: 20, color: tokens.inkMuted }} />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Button
                type="submit"
                disabled={loading}
                endIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
                sx={{
                  height: 46,
                  mt: 1,
                  borderRadius: "6px",
                  textTransform: "none",
                  fontSize: 15,
                  fontWeight: 500,
                  backgroundColor: tokens.accent,
                  color: "#F3F6F4",
                  "&:hover": { backgroundColor: tokens.accentHover },
                  "&.Mui-disabled": { backgroundColor: tokens.accent, color: "rgba(243,246,244,0.7)" },
                }}
              >
                {loading ? "Signing in…" : "Sign in →"}
              </Button>
            </Stack>
          </Box>

          <Typography sx={{ mt: 2.5, fontSize: 12, color: tokens.inkMuted, fontFamily: tokens.fMono }}>
            Protected by role-based access control.
          </Typography>

          <Typography align="center" sx={{ mt: 3.5, fontSize: 14, color: tokens.inkSoft }}>
            New to DeliveryLens?{" "}
            <Link
              component={RouterLink}
              to="/register"
              underline="hover"
              sx={{ fontWeight: 600, color: tokens.accent, "&:hover": { color: tokens.accentHover } }}
            >
              Create an account
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default LoginPage;
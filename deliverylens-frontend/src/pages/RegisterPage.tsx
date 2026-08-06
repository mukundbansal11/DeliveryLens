import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputAdornment,
  InputLabel,
  Link,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  BadgeOutlined,
  EmailOutlined,
  LockOutlined,
  PersonOutlineRounded,
} from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";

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

const RegisterPage = () => {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

const PASSWORD_REGEX = /^\d{8}$/;

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!firstName || !lastName || !email || !password || !role) {
      setErrorMessage("Please complete all required fields.");
      return;
    }

    try {
      setErrorMessage("");
      setLoading(true);

      if(!PASSWORD_REGEX.test(password)){
        setErrorMessage("Password must be 8 digit. ")
        setLoading(false);
        return;
      }

      await registerUser({ firstName, lastName, email, password, role });

      navigate("/login");
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Unable to create the account.");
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
        gridTemplateColumns: { xs: "1fr", md: "0.95fr 1.05fr" },
        backgroundColor: tokens.bg,
        fontFamily: tokens.fBody,
      }}
    >
      {/* LEFT — BRAND PANEL */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          p: { md: 6, lg: 8 },
          color: "#F3F6F4",
          backgroundColor: tokens.accent,
          backgroundImage: "radial-gradient(at 85% 15%, rgba(255,255,255,0.05) 0%, transparent 55%)",
          position: "relative",
          overflowY: "auto",
          // Hide scrollbar styles for Left Panel
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        <CornerMark pos="tl" />
        <CornerMark pos="br" />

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
            Role-tailored from day one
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
            One workspace.
            <br />
            <Box component="em" sx={{ fontStyle: "italic", fontWeight: 500 }}>
              Three views that fit the job.
            </Box>
          </Typography>

          <Typography sx={{ color: "#B9C7C2", fontSize: 15, lineHeight: 1.7, mb: 4.5 }}>
            Project managers, team leads, and team members each see exactly what matters to
            them — nothing borrowed from another role's dashboard.
          </Typography>

          <Stack spacing={0} sx={{ border: "1px solid rgba(243,246,244,0.14)", borderRadius: "8px", overflow: "hidden", mb: 4 }}>
            {[
              { role: "Project manager", desc: "Health, risk ranking, milestones, approvals." },
              { role: "Team lead", desc: "Dependencies, blocker age, workload balance." },
              { role: "Team member", desc: "Your tasks, your blockers, your notifications." },
            ].map((r, i) => (
              <Box
                key={r.role}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 2,
                  p: "14px 16px",
                  borderTop: i > 0 ? "1px solid rgba(243,246,244,0.1)" : "none",
                }}
              >
                <Typography sx={{ fontFamily: tokens.fDisplay, fontWeight: 600, fontSize: 14, whiteSpace: "nowrap" }}>
                  {r.role}
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#B9C7C2", textAlign: "right" }}>{r.desc}</Typography>
              </Box>
            ))}
          </Stack>

          <Stack
  direction="row"
  sx={{
    borderTop: "1px solid rgba(243,246,244,0.14)",
    pb: 3,
  }}
>
  {[
    { val: "3", label: "project roles" },
    { val: "6", label: "core services" },
    { val: "1", label: "shared workspace" },
  ].map((r, i) => (
    <Box
      key={i}
      sx={{
        flex: 1,
        pt: 2,
        borderRight:
          i < 2
            ? "1px solid rgba(243,246,244,0.14)"
            : "none",
      }}
    >
      <Typography
        sx={{
          fontFamily: tokens.fMono,
          fontSize: 16.5,
          fontWeight: 500,
          color: "#F3F6F4",
        }}
      >
        {r.val}
      </Typography>

      <Typography
        sx={{
          fontFamily: tokens.fMono,
          fontSize: 10.5,
          color: "#9FB3AC",
          mt: 0.5,
        }}
      >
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
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 460 }}>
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
            Create account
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
            Set up your workspace
          </Typography>

          <Typography sx={{ color: tokens.inkSoft, mb: 3.5, fontSize: 14.5 }}>
            Join DeliveryLens and manage project delivery with real visibility.
          </Typography>

          {errorMessage && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: "6px" }}>
              {errorMessage}
            </Alert>
          )}

          <Box component="form" onSubmit={handleRegister}>
            <Stack spacing={2.25}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                <TextField
                  label="First name"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  fullWidth
                  sx={textFieldSx}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineRounded sx={{ color: tokens.inkMuted, fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <TextField
                  label="Last name"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  fullWidth
                  sx={textFieldSx}
                />
              </Box>

              <TextField
                label="Work email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@company.com"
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
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                helperText="Use at least 8 characters."
                fullWidth
                sx={textFieldSx}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlined sx={{ color: tokens.inkMuted, fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <FormControl fullWidth sx={textFieldSx}>
                <InputLabel>Select your role</InputLabel>
                <Select
                  value={role}
                  label="Select your role"
                  onChange={(event) => setRole(event.target.value)}
                  startAdornment={
                    <InputAdornment position="start">
                      <BadgeOutlined sx={{ color: tokens.inkMuted, fontSize: 20, ml: 0.5 }} />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="PROJECT_MANAGER">Project Manager</MenuItem>
                  <MenuItem value="TEAM_LEAD">Team Lead</MenuItem>
                  <MenuItem value="TEAM_MEMBER">Team Member</MenuItem>
                </Select>
              </FormControl>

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
                {loading ? "Creating account…" : "Create account →"}
              </Button>
            </Stack>
          </Box>

          <Typography sx={{ mt: 2, fontSize: 12, color: tokens.inkMuted, fontFamily: tokens.fMono }}>
            Your role determines what you can see and approve.
          </Typography>

          <Typography align="center" sx={{ mt: 3, fontSize: 14, color: tokens.inkSoft }}>
            Already have an account?{" "}
            <Link
              component={RouterLink}
              to="/login"
              underline="hover"
              sx={{ fontWeight: 600, color: tokens.accent, "&:hover": { color: tokens.accentHover } }}
            >
              Sign in
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default RegisterPage;
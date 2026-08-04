import React from "react";
import { Box, Button, Container, Grid, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

/**
 * Fonts used: Fraunces (display/serif), Inter (body), IBM Plex Mono (data/labels).
 * Add this to your public/index.html <head> if not already present:
 *
 * <link rel="preconnect" href="https://fonts.googleapis.com" />
 * <link
 *   href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
 *   rel="stylesheet"
 * />
 */

const tokens = {
  bg: "#FBFBF9",
  bgAlt: "#F5F5F2",
  panel: "#FFFFFF",
  border: "#E6E6E1",
  borderStrong: "#D7D7D0",
  ink: "#15171B",
  inkSoft: "#5B5F68",
  inkMuted: "#93968E",
  accent: "#16332E",
  accentHover: "#0E211D",
  green: "#1F7A50",
  amber: "#B4740E",
  red: "#B0402E",
  fDisplay: "'Fraunces', serif",
  fBody: "'Inter', sans-serif",
  fMono: "'IBM Plex Mono', monospace",
};

const registryServices = [
  { id: "01", name: "Identity & Access", desc: "Role-based auth (JWT) for PMs, team leads, and members.", tags: "SPRING BOOT · JWT" },
  { id: "02", name: "Project & Task", desc: "System of record for tasks, dependencies, milestones, blockers.", tags: "SPRING BOOT · POSTGRESQL" },
  { id: "03", name: "Impact Analysis", desc: "Calculates ripple effects and change-request schedule impact.", tags: "SPRING BOOT · OPENFEIGN" },
  { id: "04", name: "Health & Risk", desc: "Engineers green / amber / red delivery health scores.", tags: "SPRING BOOT" },
  { id: "05", name: "AI Insight", desc: "Gemini-generated executive summaries with a deterministic Java fallback.", tags: "SPRING BOOT · GEMINI API" },
  { id: "06", name: "Notification", desc: "In-app alerts for critical-path delays and blocker thresholds.", tags: "SPRING BOOT" },
];

const features = [
  { title: "Automatic critical-path delay detection", desc: "Flags the tasks that actually move your deadline." },
  { title: "Change-request impact scoring", desc: "Quantifies schedule effect before you approve scope." },
  { title: "Workload imbalance flags", desc: "Surfaces overallocation before it becomes a blocker." },
  { title: "Deterministic health classification", desc: "Green, amber, red — computed the same way every time." },
];

const roleViews = [
  { role: "Project managers", desc: "Health reporting, risk ranking, milestone tracking, change-request approvals." },
  { role: "Team leads", desc: "Dependency mapping, blocker-age monitoring, workload balancing." },
  { role: "Team members", desc: "Personal task list, blocker raising, status updates." },
];

const EyebrowLabel: React.FC<{ children: React.ReactNode; sx?: object }> = ({ children, sx }) => (
  <Typography
    sx={{
      fontFamily: tokens.fMono,
      fontSize: 11.5,
      letterSpacing: "1.6px",
      color: tokens.accent,
      textTransform: "uppercase",
      ...sx,
    }}
  >
    {children}
  </Typography>
);

const DependencyDiagram: React.FC = () => (
  <Box
    sx={{
      backgroundColor: tokens.panel,
      border: `1px solid ${tokens.border}`,
      borderRadius: "8px",
      position: "relative",
      p: { xs: 2.5, md: "30px 22px" },
    }}
  >
    <Typography
      sx={{
        position: "absolute",
        top: 16,
        left: 22,
        fontFamily: tokens.fMono,
        fontSize: 10,
        color: tokens.inkMuted,
        letterSpacing: "1px",
        textTransform: "uppercase",
      }}
    >
      Critical path — live trace
    </Typography>
    <svg viewBox="0 0 420 300" width="100%" height="auto" style={{ marginTop: 24, fontFamily: tokens.fMono }}>
      <line x1="40" y1="60" x2="120" y2="60" stroke="#D7D7D0" strokeWidth={1.4} />
      <line x1="120" y1="60" x2="200" y2="60" stroke="#D7D7D0" strokeWidth={1.4} />
      <line x1="200" y1="60" x2="280" y2="150" stroke="#B0402E" strokeWidth={1.4} opacity={0.55} />
      <line x1="200" y1="60" x2="280" y2="220" stroke="#B0402E" strokeWidth={1.4} opacity={0.35} />

      <circle cx="40" cy="60" r="6.5" fill="#FBFBF9" stroke="#93968E" strokeWidth={1.6} />
      <text x="40" y="40" textAnchor="middle" fontSize="10" fill="#93968E">TASK-012</text>

      <circle cx="120" cy="60" r="6.5" fill="#FBFBF9" stroke="#93968E" strokeWidth={1.6} />
      <text x="120" y="40" textAnchor="middle" fontSize="10" fill="#93968E">TASK-014</text>

      <circle cx="200" cy="60" r="7.5" fill="#FBFBF9" stroke="#B0402E" strokeWidth={2} />
      <text x="200" y="38" textAnchor="middle" fontSize="10.5" fill="#B0402E" fontWeight={500}>TASK-021</text>
      <text x="200" y="80" textAnchor="middle" fontSize="9" fill="#B0402E">+3d delay</text>

      <circle cx="280" cy="150" r="6.5" fill="#FBFBF9" stroke="#B4740E" strokeWidth={1.8} />
      <text x="296" y="148" textAnchor="start" fontSize="10" fill="#B4740E">TASK-022</text>
      <text x="296" y="161" textAnchor="start" fontSize="8.5" fill="#93968E">at risk</text>

      <circle cx="280" cy="220" r="6.5" fill="#FBFBF9" stroke="#B4740E" strokeWidth={1.8} opacity={0.75} />
      <text x="296" y="218" textAnchor="start" fontSize="10" fill="#B4740E" opacity={0.85}>TASK-029</text>
      <text x="296" y="231" textAnchor="start" fontSize="8.5" fill="#93968E">at risk</text>

      <circle r="3.5" fill="#B0402E">
        <animateMotion dur="2.4s" repeatCount="indefinite" path="M200,60 L280,150" />
      </circle>
      <circle r="3.5" fill="#B4740E" opacity={0.75}>
        <animateMotion dur="2.8s" repeatCount="indefinite" path="M200,60 L280,220" />
      </circle>
    </svg>
  </Box>
);

export const LandingPage: React.FC = () => {
  return (
    <Box sx={{ backgroundColor: tokens.bg, color: tokens.ink, minHeight: "100vh", fontFamily: tokens.fBody }}>
      {/* ---------------- NAV ---------------- */}
      <Box
        component="nav"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backgroundColor: "rgba(251, 251, 249, 0.9)",
          backdropFilter: "blur(8px)",
          borderBottom: `1px solid ${tokens.border}`,
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}>
            <Box component={RouterLink} to="/" sx={{ display: "flex", alignItems: "center", gap: 1.5, textDecoration: "none", color: "inherit" }}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  border: `1.3px solid ${tokens.accent}`,
                  display: "grid",
                  placeItems: "center",
                  fontFamily: tokens.fDisplay,
                  fontWeight: 600,
                  color: tokens.accent,
                  fontSize: 15,
                }}
              >
                D
              </Box>
              <Box>
                <Typography sx={{ fontFamily: tokens.fDisplay, fontWeight: 600, fontSize: 18, letterSpacing: "-0.2px", lineHeight: 1.1 }}>
                  DeliveryLens
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mt: "1px" }}>
                  <Box sx={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: tokens.green }} />
                  <Typography sx={{ fontFamily: tokens.fMono, fontSize: 9, letterSpacing: "1.2px", color: tokens.inkMuted, textTransform: "uppercase" }}>
                    svc-status: operational
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Stack direction="row" spacing={4.5} sx={{ display: { xs: "none", md: "flex" } }}>
              <Typography component="a" href="#registry" sx={{ color: tokens.inkSoft, textDecoration: "none", fontSize: 13.5, "&:hover": { color: tokens.ink } }}>
                Architecture
              </Typography>
              <Typography component="a" href="#features" sx={{ color: tokens.inkSoft, textDecoration: "none", fontSize: 13.5, "&:hover": { color: tokens.ink } }}>
                Features
              </Typography>
              <Typography component="a" href="#insight" sx={{ color: tokens.inkSoft, textDecoration: "none", fontSize: 13.5, "&:hover": { color: tokens.ink } }}>
                AI insight
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1.25} alignItems="center">
              <Button
                component={RouterLink}
                to="/login"
                sx={{
                  color: tokens.ink,
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: 14,
                  px: 2.25,
                  borderRadius: "3px",
                  border: `1px solid ${tokens.borderStrong}`,
                  "&:hover": { borderColor: tokens.accent, color: tokens.accent, backgroundColor: "transparent" },
                }}
              >
                Sign In
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                sx={{
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: 14,
                  borderRadius: "3px",
                  px: 2.25,
                  backgroundColor: tokens.accent,
                  color: "#F3F6F4",
                  "&:hover": { backgroundColor: tokens.accentHover },
                }}
              >
                Get Started
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* ---------------- HERO ---------------- */}
      <Container maxWidth="lg" sx={{ pt: { xs: 7, md: 12 }, pb: { xs: 6, md: 8 } }}>
        <Grid container spacing={{ xs: 5, md: 8 }} alignItems="center">
          <Grid item xs={12} md={6.5}>
            <EyebrowLabel sx={{ mb: 3.25 }}>Dependency-aware delivery intelligence</EyebrowLabel>

            <Typography
              sx={{
                fontFamily: tokens.fDisplay,
                fontWeight: 600,
                fontSize: { xs: 32, md: 46 },
                lineHeight: 1.16,
                letterSpacing: "-1px",
                mb: 2.75,
                color: tokens.ink,
              }}
            >
              One late task doesn&apos;t matter.
              <br />
              Knowing{" "}
              <Box component="em" sx={{ fontStyle: "italic", color: tokens.accent, fontWeight: 500 }}>
                which one does.
              </Box>
            </Typography>

            <Typography sx={{ color: tokens.inkSoft, fontSize: 16.5, lineHeight: 1.7, maxWidth: 460, mb: 4.25 }}>
              DeliveryLens traces every dependency in your plan. When something slips, you see exactly what it
              threatens downstream — not just that something, somewhere, turned red.
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.75} sx={{ mb: 6 }}>
              <Button
                component={RouterLink}
                to="/register"
                sx={{
                  height: 46,
                  px: 3,
                  borderRadius: "3px",
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: 14.5,
                  backgroundColor: tokens.accent,
                  color: "#F3F6F4",
                  "&:hover": { backgroundColor: tokens.accentHover },
                }}
              >
                Open workspace →
              </Button>
              <Button
                component={RouterLink}
                to="/login"
                sx={{
                  height: 46,
                  px: 3,
                  borderRadius: "3px",
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: 14.5,
                  color: tokens.ink,
                  border: `1px solid ${tokens.borderStrong}`,
                  "&:hover": { borderColor: tokens.accent, color: tokens.accent, backgroundColor: "transparent" },
                }}
              >
                See a live risk trace
              </Button>
            </Stack>

            <Stack direction="row" sx={{ borderTop: `1px solid ${tokens.border}` }}>
              {[
                { val: "<1.2s", label: "risk score refresh" },
                { val: "6", label: "decoupled services" },
                { val: "3-hop", label: "dependency tracing" },
              ].map((r, i) => (
                <Box key={i} sx={{ flex: 1, pt: 2.25, borderRight: i < 2 ? `1px solid ${tokens.border}` : "none" }}>
                  <Typography sx={{ fontFamily: tokens.fMono, fontSize: 19, fontWeight: 500, color: tokens.accent }}>
                    {r.val}
                  </Typography>
                  <Typography sx={{ fontFamily: tokens.fMono, fontSize: 11.5, color: tokens.inkMuted, mt: 0.5 }}>
                    {r.label}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Grid>

          <Grid item xs={12} md={5.5}>
            <DependencyDiagram />
          </Grid>
        </Grid>
      </Container>

      {/* ---------------- SERVICE REGISTRY ---------------- */}
      <Box id="registry" sx={{ py: { xs: 8, md: 11 }, backgroundColor: tokens.bgAlt, borderTop: `1px solid ${tokens.border}`, borderBottom: `1px solid ${tokens.border}` }}>
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 580, mb: 6 }}>
            <EyebrowLabel>Enterprise architecture</EyebrowLabel>
            <Typography sx={{ fontFamily: tokens.fDisplay, fontWeight: 600, fontSize: 30, letterSpacing: "-0.5px", mt: 1.5, mb: 1.75, color: tokens.ink }}>
              Service registry
            </Typography>
            <Typography sx={{ color: tokens.inkSoft, fontSize: 15, lineHeight: 1.7 }}>
              Six decoupled Spring Boot services behind a single gateway. Each one owns exactly one job — nothing
              shares state it doesn&apos;t need to.
            </Typography>
          </Box>

          <Box>
            {registryServices.map((s, i) => (
              <Grid
                container
                key={s.id}
                spacing={2.5}
                alignItems="center"
                sx={{
                  py: 2.5,
                  borderTop: `1px solid ${tokens.border}`,
                  borderBottom: i === registryServices.length - 1 ? `1px solid ${tokens.border}` : "none",
                }}
              >
                <Grid item xs={2} sm={1}>
                  <Typography sx={{ fontFamily: tokens.fMono, fontSize: 12, color: tokens.inkMuted }}>{s.id}</Typography>
                </Grid>
                <Grid item xs={10} sm={2.5}>
                  <Typography sx={{ fontFamily: tokens.fDisplay, fontWeight: 600, fontSize: 16, color: tokens.ink }}>
                    {s.name}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography sx={{ color: tokens.inkSoft, fontSize: 13.5, lineHeight: 1.5 }}>{s.desc}</Typography>
                </Grid>
                <Grid item xs={12} sm={2.5}>
                  <Typography sx={{ fontFamily: tokens.fMono, fontSize: 11, color: tokens.inkMuted, textAlign: { xs: "left", sm: "right" } }}>
                    {s.tags}
                  </Typography>
                </Grid>
              </Grid>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ---------------- FEATURES ---------------- */}
      <Container id="features" maxWidth="lg" sx={{ py: { xs: 8, md: 11 } }}>
        <Grid container spacing={{ xs: 6, md: 8 }} alignItems="flex-start">
          <Grid item xs={12} md={6}>
            <EyebrowLabel>Real signal intelligence</EyebrowLabel>
            <Typography sx={{ fontFamily: tokens.fDisplay, fontWeight: 600, fontSize: 30, letterSpacing: "-0.5px", mt: 1.5, mb: 3 }}>
              No sugarcoating.
              <br />
              Just data-driven health.
            </Typography>
            <Typography sx={{ color: tokens.inkSoft, fontSize: 15, lineHeight: 1.7, mb: 4.75 }}>
              Status shouldn&apos;t come from guesses at standup. DeliveryLens reads it straight from task
              dependencies, critical-path logic, and blocker age.
            </Typography>

            <Stack spacing={3.25}>
              {features.map((f, i) => (
                <Box key={i} sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                  <Box
                    sx={{
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      border: `1.3px solid ${tokens.accent}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      mt: "2px",
                    }}
                  >
                    <Box sx={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: tokens.accent }} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 15.5, color: tokens.ink, fontWeight: 500, lineHeight: 1.5 }}>{f.title}</Typography>
                    <Typography sx={{ fontSize: 13.5, color: tokens.inkSoft, mt: 0.5 }}>{f.desc}</Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box sx={{ backgroundColor: tokens.panel, border: `1px solid ${tokens.border}`, borderRadius: "8px" }}>
              <Typography
                sx={{
                  p: "18px 22px",
                  borderBottom: `1px solid ${tokens.border}`,
                  fontFamily: tokens.fMono,
                  fontSize: 10.5,
                  letterSpacing: "1.2px",
                  color: tokens.inkMuted,
                  textTransform: "uppercase",
                }}
              >
                Role-tailored views
              </Typography>
              {roleViews.map((r, i) => (
                <Box
                  key={i}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2.5,
                    p: "18px 22px",
                    borderBottom: i < roleViews.length - 1 ? `1px solid ${tokens.border}` : "none",
                  }}
                >
                  <Typography sx={{ fontFamily: tokens.fDisplay, fontWeight: 600, fontSize: 15, color: tokens.ink, whiteSpace: "nowrap" }}>
                    {r.role}
                  </Typography>
                  <Typography sx={{ color: tokens.inkSoft, fontSize: 12.5, textAlign: "right", maxWidth: 230 }}>
                    {r.desc}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* ---------------- CTA ---------------- */}
      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 11 } }}>
        <Box sx={{ backgroundColor: tokens.accent, borderRadius: "10px", p: { xs: 4, md: "64px 48px" }, textAlign: "center" }}>
          <Typography sx={{ fontFamily: tokens.fDisplay, fontWeight: 600, fontSize: { xs: 24, md: 30 }, letterSpacing: "-0.4px", mb: 2, color: "#F3F6F4" }}>
            See your plan&apos;s real critical path.
          </Typography>
          <Typography sx={{ color: "#B9C7C2", fontSize: 15, mb: 3.75 }}>
            Sign in to open your workspace, or create an account to try it on your own project.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.75} justifyContent="center">
            <Button
              component={RouterLink}
              to="/register"
              sx={{
                height: 46,
                px: 3,
                borderRadius: "3px",
                textTransform: "none",
                fontWeight: 500,
                fontSize: 14.5,
                backgroundColor: "#F3F6F4",
                color: tokens.accent,
                "&:hover": { backgroundColor: "#E3EAE7" },
              }}
            >
              Create Account
            </Button>
            <Button
              component={RouterLink}
              to="/login"
              sx={{
                height: 46,
                px: 3,
                borderRadius: "3px",
                textTransform: "none",
                fontWeight: 500,
                fontSize: 14.5,
                color: "#F3F6F4",
                border: "1px solid rgba(243, 246, 244, 0.3)",
                "&:hover": { borderColor: "#F3F6F4", backgroundColor: "transparent" },
              }}
            >
              Sign In
            </Button>
          </Stack>
        </Box>
      </Container>

      {/* ---------------- FOOTER ---------------- */}
      <Box sx={{ borderTop: `1px solid ${tokens.border}`, py: 3.5 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
            <Typography sx={{ fontSize: 12.5, color: tokens.inkMuted }}>© 2026 DeliveryLens Inc. Built by Mukund Bansal.</Typography>
            <Typography sx={{ fontFamily: tokens.fMono, fontSize: 11, color: tokens.inkMuted }}>
              JAVA 17 · SPRING BOOT · POSTGRESQL · REACT · TYPESCRIPT · GEMINI AI
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
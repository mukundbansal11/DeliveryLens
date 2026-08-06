import { Box, Typography } from "@mui/material";
import { getLoggedInUser, getLoggedInUserRole } from "../utils/roleUtils";

const COLORS = {
  background: "#FBFBF9",
  primary: "#16332E",
  textPrimary: "#15171B",
  textSecondary: "#5B5F68",
  textMuted: "#93968E",
  borderLight: "#E6E6E1",
  borderStrong: "#D7D7D0",
};

const FONTS = {
  display: "'Fraunces', serif",
  body: "'Inter', sans-serif",
  mono: "'IBM Plex Mono', monospace",
};

type RoleContent = {
  badge: string;
  message: string;
};

const ROLE_CONTENT: Record<string, RoleContent> = {
  PROJECT_MANAGER: {
    badge: "PROJECT MANAGER WORKSPACE",
    message: "Review project health, risks, and delivery priorities.",
  },

  TEAM_LEAD: {
    badge: "TEAM LEAD WORKSPACE",
    message: "Monitor team progress, dependencies, and delivery issues.",
  },

  TEAM_MEMBER: {
    badge: "TEAM MEMBER WORKSPACE",
    message: "Stay focused on your assigned work and keep delivery moving.",
  },
};

const DEFAULT_CONTENT: RoleContent = {
  badge: "WORKSPACE",
  message: "Welcome to your project delivery workspace.",
};

const DashboardPage = () => {
  const user = getLoggedInUser();
  const userRole = getLoggedInUserRole();

  const formattedRole = userRole
    ? userRole.replaceAll("_", " ")
    : "USER";

  const firstName = user?.firstName || "User";

  const content =
    (userRole && ROLE_CONTENT[userRole]) ||
    DEFAULT_CONTENT;

  return (
    <Box
      sx={{
        maxWidth: 1200,
        mx: "auto",
        pt: 1,
        px: 1,
        overflow: "hidden", // Fix 1: Root box me extra scroll overflow disable kar diya

        "@keyframes heroFadeUp": {
          "0%": {
            opacity: 0,
            transform: "translateY(16px)",
          },
          "100%": {
            opacity: 1,
            transform: "translateY(0)",
          },
        },

        "@keyframes nodeFadeIn": {
          "0%": {
            opacity: 0,
            transform: "scale(0.85)",
          },
          "100%": {
            opacity: 1,
            transform: "scale(1)",
          },
        },

        "@keyframes nodePulse": {
          "0%": {
            opacity: 0.55,
          },
          "50%": {
            opacity: 1,
          },
          "100%": {
            opacity: 0.55,
          },
        },

        "@keyframes dotMove": {
          "0%": {
            offsetDistance: "0%",
            opacity: 0,
          },
          "10%": {
            opacity: 1,
          },
          "90%": {
            opacity: 1,
          },
          "100%": {
            offsetDistance: "100%",
            opacity: 0,
          },
        },

        "@media (prefers-reduced-motion: reduce)": {
          "& *": {
            animation: "none !important",
            transition: "none !important",
          },
        },
      }}
    >
      <Box
        sx={{
          // Fix 2: Dynamic height using fit-content / calc safe bounds
          minHeight: {
            xs: "auto",
            md: "calc(100vh - 160px)",
          },

          bgcolor: COLORS.background,

          p: {
            xs: 3,
            sm: 4,
            md: 5, // Fix 3: Padding responsive & clean
          },

          borderRadius: 3,

          border: `1px solid ${COLORS.borderLight}`,

          display: "flex",

          flexDirection: {
            xs: "column",
            md: "row",
          },

          alignItems: "center",

          justifyContent: "space-between",

          gap: {
            xs: 4,
            md: 6,
          },

          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            flex: 1,

            width: "100%",

            maxWidth: 520,

            animation:
              "heroFadeUp 0.5s ease-out both",
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.mono,

              fontSize: 12,

              letterSpacing: "0.08em",

              color: COLORS.primary,

              border:
                `1px solid ${COLORS.borderStrong}`,

              display: "inline-block",

              px: 1.2,

              py: 0.5,

              borderRadius: 1,

              mb: 3,

              bgcolor: "#FFFFFF",
            }}
          >
            {content.badge}
          </Typography>

          <Typography
            sx={{
              fontFamily: FONTS.display,

              fontWeight: 700,

              fontSize: {
                xs: 34,
                sm: 42,
                md: 50,
              },

              lineHeight: 1.1,

              letterSpacing: "-1.2px",

              color: COLORS.textPrimary,

              mb: 2,
            }}
          >
            Welcome back,
            <br />
            {firstName}! 👋
          </Typography>

          <Typography
            sx={{
              fontFamily: FONTS.mono,

              fontSize: 12,

              letterSpacing: "0.08em",

              color: COLORS.textMuted,

              mb: 2,
            }}
          >
            ROLE: {formattedRole}
          </Typography>

          <Typography
            sx={{
              color: COLORS.textSecondary,

              fontFamily: FONTS.body,

              fontSize: {
                xs: 15,
                md: 17,
              },

              lineHeight: 1.7,

              maxWidth: 480,
            }}
          >
            {content.message}
          </Typography>
        </Box>

        <Box
          sx={{
            flex: 1,

            width: "100%",

            maxWidth: {
              xs: "100%",
              md: 520,
            },

            display: "flex",

            justifyContent: "center",

            alignItems: "center",
          }}
        >
          <Box
            component="svg"

            viewBox="0 0 420 220"

            sx={{
              width: "100%",

              height: "auto",

              maxHeight: {
                xs: 220,
                md: 300,
              },

              display: "block",
            }}
          >
            <path
              d="M 40 170 C 100 170, 100 60, 160 60"

              stroke={COLORS.borderStrong}

              strokeWidth="1.5"

              fill="none"
            />

            <path
              d="M 160 60 C 210 60, 210 120, 260 120"

              stroke={COLORS.borderStrong}

              strokeWidth="1.5"

              fill="none"
            />

            <path
              d="M 260 120 C 300 120, 300 40, 350 40"

              stroke={COLORS.borderStrong}

              strokeWidth="1.5"

              fill="none"
            />

            <path
              d="M 160 60 C 190 60, 190 170, 260 170"

              stroke={COLORS.borderStrong}

              strokeWidth="1.5"

              fill="none"
            />

            <circle
              cx="40"

              cy="170"

              r="7"

              fill={COLORS.background}

              stroke={COLORS.borderStrong}

              strokeWidth="1.5"

              style={{
                animation:
                  "nodeFadeIn 0.5s ease-out both",

                animationDelay: "0.1s",
              }}
            />

            <circle
              cx="160"

              cy="60"

              r="8"

              fill={COLORS.primary}

              style={{
                animation:
                  "nodeFadeIn 0.5s ease-out both, nodePulse 3.2s ease-in-out infinite",

                animationDelay:
                  "0.2s, 0.7s",
              }}
            />

            <circle
              cx="260"

              cy="120"

              r="7"

              fill={COLORS.background}

              stroke={COLORS.borderStrong}

              strokeWidth="1.5"

              style={{
                animation:
                  "nodeFadeIn 0.5s ease-out both",

                animationDelay: "0.3s",
              }}
            />

            <circle
              cx="350"

              cy="40"

              r="7"

              fill={COLORS.background}

              stroke={COLORS.borderStrong}

              strokeWidth="1.5"

              style={{
                animation:
                  "nodeFadeIn 0.5s ease-out both",

                animationDelay: "0.4s",
              }}
            />

            <circle
              cx="260"

              cy="170"

              r="7"

              fill={COLORS.background}

              stroke={COLORS.borderStrong}

              strokeWidth="1.5"

              style={{
                animation:
                  "nodeFadeIn 0.5s ease-out both",

                animationDelay: "0.5s",
              }}
            />

            <circle
              r="3.5"

              fill={COLORS.primary}

              style={{
                offsetPath:
                  "path('M 40 170 C 100 170, 100 60, 160 60')",

                animation:
                  "dotMove 5s linear infinite",
              }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardPage;
import {
  BrowserRouter,
  Route,
  Routes,
} from "react-router-dom";

import AppLayout from "../components/layout/AppLayout";
import LandingPage from "../pages/LandingPage";
import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ProjectsPage from "../pages/ProjectsPage";
import ProjectDetailPage from "../pages/ProjectDetailPage";
import HealthRiskPage from "../pages/HealthRiskPage";
import ProtectedRoute from "./ProtectedRoute";
import AiInsightPage from "../pages/AiInsightPage";
import NotificationsPage from "../pages/NotificationsPage";
import MyWorkPage from "../pages/MyWorkPage";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<LandingPage />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          element={<ProtectedRoute />}
        >
          <Route
            path="/dashboard"
            element={
              <AppLayout>
                <DashboardPage />
              </AppLayout>
            }
          />

          <Route
            path="/projects"
            element={
              <AppLayout>
                <ProjectsPage />
              </AppLayout>
            }
          />

          <Route
            path="/projects/:projectId"
            element={
              <AppLayout>
                <ProjectDetailPage />
              </AppLayout>
            }
          />

          <Route
  path="/my-work"
  element={
    <AppLayout>
      <MyWorkPage />
    </AppLayout>
  }
/>

          <Route
            path="/health-risk"
            element={
              <AppLayout>
                <HealthRiskPage />
              </AppLayout>
            }
          />
          <Route
            path="/health-risks"
            element={
              <AppLayout>
                <HealthRiskPage />
              </AppLayout>
            }
          />

          <Route
  path="/ai-insights"
  element={
    <AppLayout>
      <AiInsightPage />
    </AppLayout>
  }
/>

<Route
  path="/notifications"
  element={
    <AppLayout>
      <NotificationsPage />
    </AppLayout>
  }
/>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { AuthScreen } from "./components/AuthScreen";
import { Navbar } from "./components/Navbar";

import { Dashboard } from "./pages/Dashboard";
import { MapPage } from "./pages/MapPage";
import { CheckIns } from "./pages/CheckIns";
import { Resources } from "./pages/Resources";
import { Profile } from "./pages/Profile";
import { VolunteerDashboard } from "./components/VolunteerDashboard";
import { VulnerableDashboard } from "./components/VulnerableDashboard";

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading WinterWarden...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="container mx-auto py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/checkins" element={<CheckIns />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/profile" element={<Profile />} />
          <Route
            path="/volunteer-dashboard"
            element={user?.role === "volunteer" ? <VolunteerDashboard /> : <Navigate to="/" replace />}
          />
          <Route
            path="/vulnerable-dashboard"
            element={user?.role === "vulnerable" ? <VulnerableDashboard /> : <Navigate to="/" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
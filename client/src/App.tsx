import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Authenticator } from "@aws-amplify/ui-react";
import amplifyConfig from "./amplify-config";
import { Dashboard } from "./pages/Dashboard";
import { MapPage } from "./pages/MapPage";
import { CheckIns } from "./pages/CheckIns";
import { Resources } from "./pages/Resources";
import { Profile } from "./pages/Profile";
import { Navbar } from "./components/Navbar";

Amplify.configure(amplifyConfig);

function App() {
  return (
    <BrowserRouter>
      <Authenticator>
        <div className="min-h-screen bg-gray-100">
          <Navbar />
          <div className="container mx-auto py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="map" element={<MapPage />} />
              <Route path="checkins" element={<CheckIns />} />
              <Route path="resources" element={<Resources />} />
              <Route path="profile" element={<Profile />} />
            </Routes>
          </div>
        </div>
      </Authenticator>
    </BrowserRouter>
  );
}

export default App;
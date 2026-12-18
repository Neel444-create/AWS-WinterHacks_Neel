import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import type { User } from "../types";

export const Dashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handleStartCheckin = () => {
    if (user?.role === "volunteer") {
      navigate("/volunteer-dashboard");
    } else {
      navigate("/vulnerable-dashboard");
    }
  };

  const handleViewResources = () => {
    navigate("/resources");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow pb-4">
        <h1 className="text-2xl font-bold text-gray-800">
          {user?.role === "volunteer" ? "Volunteer Dashboard" : "WinterWarden"}
        </h1>
        <p className="text-sm text-gray-500">
          Welcome! {user?.role === "volunteer" ? "Check on neighbors in need" : "Monitor your safety status"}
        </p>
      </header>

      <main className="container mx-auto py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Volunteer Stats */}
          {user?.role === "volunteer" && (
            <div className="card bg-white rounded-lg p-6 border border-gray-200">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
                Active Check-ins
              </h3>
              <div className="text-3xl font-bold text-primary">{profile?.lastCheckin ? "3 active" : "0"}</div>
            </div>
          )}

          {/* Impact Metrics */}
          <div className="card bg-white rounded-lg p-6 border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
              Nearby Residents
            </h3>
            <div className="text-3xl font-bold text-primary">Ready to help</div>
          </div>

          {/* Resources */}
          <div className="card bg-white rounded-lg p-6 border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
              Resources On Hand
            </h3>
            <div className="text-3xl font-bold text-primary text-primary">Stocked</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-2 gap-4">
          <button
            className="btn btn-primary col-span-2 py-4 text-lg text-center"
            onClick={handleStartCheckin}
          >
            Start New Check-in
          </button>
          <button
            className="btn btn-secondary col-span-2 py-4 text-center"
            onClick={handleViewResources}
          >
            View Resources
          </button>
        </div>
      </main>
    </div>
  );
};

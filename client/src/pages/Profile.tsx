import React from "react";
import { useAuth } from "../context/AuthContext";
import type { User } from "../types";

export const Profile: React.FC = () => {
  const { user, profile, refreshProfile, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100">
      <main className="container mx-auto py-8">
        <div className="card bg-white rounded-lg p-8 border border-gray-200 max-w-md mx-auto">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Profile</h2>

          {user?.role === "vulnerable" ? (
            <>
              <div className="space-y-3 mb-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Name</label>
                  <p className="text-sm text-gray-600">{user?.name || "Not set"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Phone</label>
                  <p className="text-sm text-gray-600">{user?.phone || "Not provided"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Role</label>
                  <p className="text-sm text-gray-500">Vulnerable User</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-3 mb-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Name</label>
                  <p className="text-sm text-gray-600">{user?.name || "Not set"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Phone</label>
                  <p className="text-sm text-gray-600">{user?.phone || "Not provided"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Role</label>
                  <p className="text-sm text-gray-500">Volunteer</p>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Last Check-in</label>
            <p className="text-sm text-gray-500">
              {profile?.lastCheckin
                ? new Date(profile.lastCheckin).toLocaleString()
                : "No recent check-in"}
            </p>
          </div>

          <div className="mt-8">
            <button
              onClick={refreshProfile}
              className="w-full px-4 py-2 bg-primary text-white rounded-md font-medium text-sm hover:bg-primary-dark transition-colors"
            >
              Refresh Profile
            </button>
            <button
              onClick={signOut}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md font-medium text-sm hover:bg-gray-200 transition-colors mt-3"
            >
              Sign Out
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
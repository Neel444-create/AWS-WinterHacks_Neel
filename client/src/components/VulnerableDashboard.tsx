import React from "react";
import { useAuth } from "../context/AuthContext";
import type { User } from "../types";

export const VulnerableDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const volunteerId = localStorage.getItem("userId") || "";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">WinterWarden - Stay Safe</h2>
        <p className="text-sm text-gray-500">Check in daily to let your community know you're safe.</p>
      </div>

      <div className="card bg-gradient-to-b from-green-50 to-gray-50 rounded-xl border border-gray-100 p-6">
        <div className="flex items-start space-x-3">
          {user && user.role === "vulnerable" ? (
            <>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-500 font-bold text-xs">
                {user.name?.charAt(0) || "U"}
              </div>
              <div className="ml-3">
                <p className="font-medium text-gray-800">{user?.name || "Vulnerable User"}</p>
                <p className="text-sm text-gray-500">Winter wellness monitor</p>
              </div>
            </>
          ) : (
            <div className="w-12 h-12 bg-gray-200 rounded-center text-gray-400 text-sm">📋</div>
          )}
        </div>

        <div className="mt-4">
          <button className="btn btn-primary w-full py-3 mt-4">
            Schedule Daily Check-in Call
            <svg className="inline ml-2 w-4 h-4" viewBox="0 0 24 24">
              <path fill="none" stroke="currentColor" strokeWidth="2" d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>
        </div>

        {profile?.lastCheckin && (
          <div className="mt-4 p-4 bg-white rounded-md text-sm text-gray-700">
            <div>✅ Last check-in: {new Date(profile.lastCheckin).toLocaleDateString()}</div>
            <div className="mt-1">{profile.lastCheckin ? "Marked as safe" : "No recent check-in"}</div>
          </div>
        )}
      </div>

      <div className="card bg-white rounded-lg p-6">
        <h3 className="font-medium text-gray-700 mb-3">Resources Available</h3>
        <div className="space-y-2">
          <ResourceCard resource={{ resourceId: "1", type: "Blankets", description: "Winter emergency blankets", quantity: 5, status: "available" }} />
          <ResourceCard resource={{ resourceId: "2", type: "Food", description: "Canned goods & dry rations", quantity: 3, status: "available" }} />
          <ResourceCard resource={{ resourceId: "3", type: "Medicine", description: "Basic first aid & meds", quantity: 1, status: "available" }} />
        </div>
      </div>
    </div>
  );
};
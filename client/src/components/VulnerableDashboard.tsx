
import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useResources } from "../hooks/useResources";
import { ResourceCard } from "./ResourceCard";

export const VulnerableDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const { resources, loading, list } = useResources();

  useEffect(() => {
    void list().catch(() => undefined);
  }, [list]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">
          WinterWarden - Stay Safe
        </h2>
        <p className="text-sm text-gray-500">
          Check in daily to let your community know you're safe.
        </p>
      </div>

      <div className="card bg-gradient-to-b from-green-50 to-gray-50 rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-500 font-bold">
            {user?.name?.charAt(0) || "U"}
          </div>

          <div>
            <p className="font-medium text-gray-800">
              {user?.name || "Vulnerable User"}
            </p>
            <p className="text-sm text-gray-500">
              Winter wellness monitor
            </p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm text-gray-600">
            Daily check-in support is available through your community volunteer.
          </p>
        </div>

        {profile?.lastCheckin && (
          <div className="mt-4 p-4 bg-white rounded-md text-sm text-gray-700">
            Last check-in:{" "}
            {new Date(profile.lastCheckin).toLocaleString()}
          </div>
        )}
      </div>

      <div className="card bg-white rounded-lg p-6">
        <h3 className="font-medium text-gray-700 mb-3">
          Resources Available
        </h3>

        {loading ? (
          <p className="text-sm text-gray-500">Loading resources...</p>
        ) : resources.length === 0 ? (
          <p className="text-sm text-gray-500">
            No resources currently available.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resources.map((resource) => (
              <ResourceCard
                key={resource.resourceId}
                resource={resource}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

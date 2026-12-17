import React, { useEffect, useState } from "react";
import { MapView } from "./MapView";
import { CheckInModal } from "./CheckInModal";
import { AlertBanner } from "./AlertBanner";
import { listVulnerable, createCheckin } from "../services/api";
import type { User } from "../types";

export const VolunteerDashboard: React.FC = () => {
  const [vulnerableUsers, setVulnerableUsers] = useState<User[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<{ message: string; type: "info" | "warning" | "success" }[]>([]);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const users = await listVulnerable();
        setVulnerableUsers(users);
      } catch {
        setAlerts((prev) => [...prev, { message: "Failed to load nearby residents", type: "warning" }]);
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Volunteer Dashboard</h2>
          <p className="text-sm text-gray-500">Check in on vulnerable residents nearby</p>
        </div>
        <div className="flex gap-2">
          <AlertBanner message={alerts.find(a => a.type === "warning")?.message || ""} visible={!!alerts.find(a => a.type === "warning")} type="warning" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <div className="card h-full">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-semibold text-gray-700">Nearby Vulnerable Residents</h3>
              <span className="text-xs bg-primary text-white px-2 py-1 rounded">{vulnerableUsers.length}</span>
            </div>
            {loading ? (
              <div className="p-8 flex justify-center items-center text-gray-400">Loading...</div>
            ) : vulnerableUsers.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No vulnerable residents nearby.</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {vulnerableUsers.map((user) => (
                  <div key={user.userId} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium text-gray-800">{user.name}</h4>
                        <p className="text-sm text-gray-500">{user.phone || "No phone"}</p>
                      </div>
                      <button
                        onClick={() => { setSelectedUser(user); setModalVisible(true); }}
                        className="text-xs bg-primary text-white px-3 py-1 rounded-full hover:bg-primary-dark"
                      >
                        Check In
                      </button>
                    </div>
                    <div className="text-xs text-gray-400">
                      Last check-in: {user.lastCheckin || "Never"} • Status: {user.status}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <MapView />
        </div>
      </div>

      {selectedUser && (
        <CheckInModal visible={modalVisible} setVisible={() => setModalVisible(false)} vulnerableUser={selectedUser} />
      )}
    </div>
  );
};
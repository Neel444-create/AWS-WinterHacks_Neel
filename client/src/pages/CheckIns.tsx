import React from "react";
import { getCheckins, createCheckin } from "../services/api";
import type { Checkin } from "../types";

export const CheckIns: React.FC = () => {
  const [checkins, setCheckins] = React.useState<Checkin[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getCheckins().then((c) => { setCheckins(c); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <main className="container mx-auto py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Check-in History</h1>

        <div className="card">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : checkins.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No check-ins yet</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {checkins.map((checkin) => (
                <div key={checkin.checkinId} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-800">{checkin.vulnerableUserId}</p>
                      <p className="text-sm text-gray-500">{new Date(checkin.timestamp).toLocaleString()}</p>
                    </div>
                    {checkin.aiSummary && (
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                        AI Analyzed
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mt-2">{checkin.response || "No response recorded"}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

import React, { useState } from "react";
import type { User } from "../types";
import {
  createCheckin,
  analyzeCheckin,
  generateWellnessCall,
} from "../services/api";

interface CheckInModalProps {
  visible: boolean;
  setVisible: (visible: boolean) => void;
  vulnerableUser: User;
}

export const CheckInModal: React.FC<CheckInModalProps> = ({
  visible,
  setVisible,
  vulnerableUser,
}) => {
  const [response, setResponse] = useState("");
  const [risk, setRisk] = useState<string | null>(null);
  const [script, setScript] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!visible) return null;

  const reset = () => {
    setVisible(false);
    setResponse("");
    setRisk(null);
    setScript(null);
    setError("");
  };

  const sendCheckin = async () => {
    if (!response.trim()) return;

    setLoading(true);
    setError("");

    try {
      let analysis;

      try {
        analysis = await analyzeCheckin(response);
      } catch {
        analysis = {
          riskLevel: "unknown",
          summary: "AI analysis unavailable",
          actionNeeded: "followup",
        };
      }

      await createCheckin({
        vulnerableUserId: vulnerableUser.userId,
        response,
        aiSummary: analysis.summary,
      });

      setRisk(analysis.riskLevel);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save check-in");
    } finally {
      setLoading(false);
    }
  };

  const generateWellness = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await generateWellnessCall(
        vulnerableUser.name,
        response
      );
      setScript(result.script);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate script");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
        <div className="p-6">
          <h3 className="text-lg font-bold text-primary mb-4">
            Wellness Check-in
          </h3>

          <p className="text-sm text-gray-600 mb-3">
            Resident: {vulnerableUser.name}
          </p>

          {script && (
            <div className="bg-gray-50 rounded-md p-3 mb-4 text-sm">
              <strong>Wellness Call Script:</strong>
              <p>{script}</p>
            </div>
          )}

          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary resize-y min-h-[100px]"
            placeholder="How is the resident feeling? Any concerns?"
            value={response}
            onChange={(e) => setResponse(e.target.value)}
          />

          {error && (
            <p className="text-sm text-red-600 mt-2">{error}</p>
          )}

          {risk && (
            <div className="bg-yellow-50 rounded-md p-3 mt-3 text-sm">
              Risk assessment: <strong>{risk}</strong>
            </div>
          )}

          <button
            onClick={sendCheckin}
            disabled={loading || response.trim().length < 3 || !!risk}
            className="w-full btn btn-primary py-2 mt-3"
          >
            {loading ? "Processing..." : "Save and Analyze Check-in"}
          </button>

          {risk && (
            <button
              onClick={generateWellness}
              disabled={loading}
              className="w-full btn btn-secondary py-2 mt-2"
            >
              Generate Care Call Script
            </button>
          )}

          <button
            onClick={reset}
            className="w-full btn btn-secondary py-2 mt-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { generateWellnessCall, analyzeCheckin } from "../services/api";
import { AlertBanner } from "./AlertBanner";

export const CheckInModal: React.FC = ({ visible: visibleProp, setVisible, vulnerableUser }) => {
  const { user, profile } = useAuth();
  const [response, setResponse] = useState<string>("");
  const [risk, setRisk] = useState<string | null>(null);
  const [isAI, setIsAI] = useState(false);
  const [script, setScript] = useState<string | null>(null);
  const [volunteerId, setVolunteerId] = useState<string>("");

  const sendCheckin = async () => {
    if (!response.trim()) return;

    setIsAI(true);
    try {
      // Analyze response for risk
      const analysis = await analyzeCheckin(response);
      setRisk(analysis.riskLevel);
      if (!analysis.actionNeeded || analysis.actionNeeded === "none") {
        // Save check-in to backend
        await generateWellnessCall(vulnerableUser?.name || "user", { response });
        setVisible(false);
      }
    } catch {
      // ignore
    }
  };

  const generateWellness = async () => {
    if (!vulnerableUser?.name) return;
    const { script: wellnessScript } = await generateWellnessCall(vulnerableUser.name, {
      response,
    });
    setScript(wellnessScript);
    setIsAI(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 transform scale-100 transition-transform duration-300" style="animation: popIn 0.3s ease-out;">
        <div className="p-6">
          <h3 className="text-lg font-bold text-primary mb-4">Wellness Check-in</h3>

          {script && (
            <div className="bg-gray-50 rounded-md p-3 mb-6 text-sm line-height-relaxed">
              <strong>Wellness Call Script:</strong> {script}
            </div>
          )}

          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary resize-y min-h-[100px]"
            placeholder="How is the resident feeling? Any concerns? (cold, food, meds, etc.)"
            value={response}
            onChange={(e) => setResponse(e.target.value)}
          />

          {isAI && !script && <p className="text-sm text-gray-500 mt-2 mb-3">AI analyzing...</p>}

          {risk && risk !== "low" && (
            <div className="bg-red-50 rounded-md p-3 mb-4 text-sm">
              <div className="text-red-600 font-medium mb-1">⚠️ Risk Detected: {risk}</div>
              <p className="text-red-700">Action recommended: Follow-up within 15 minutes.</p>
            </div>
          )}

          {!risk && !script && (
            <button
              onClick={generateWellness}
              className="w-full btn btn-primary py-2 mt-3"
              disabled={response.trim().length < 10}
            >
              Generate Care Call Script
            </button>
          )}

          <button
            onClick={() => { setVisible(false); setResponse(""); setRisk(null); setScript(null); }}
            className="w-full btn btn-secondary py-2 mt-2"
          >
            Cancel
          </button>

          {risk && risk !== "low" && (
            <div className="mt-4 text-sm">
              <button
                onClick={() => setVisible(false)}
                className="text-red-600 hover:underline">
                I'll follow up in person
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
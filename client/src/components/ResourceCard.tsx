import React, { useState } from "react";
import type { Resource } from "../types";
import { claimResource } from "../services/api";

interface ResourceCardProps {
  resource: Resource;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({ resource }) => {
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  const handleClaim = async () => {
    if (claiming || resource.status !== "available") return;

    setClaiming(true);
    setClaimError(null);

    try {
      const result = await claimResource(resource.resourceId);
      if (result.claimed) {
        // UI updated after API success; parent component will refresh the list
        return;
      }
    } catch (err: any) {
      setClaimError(
        err instanceof Error ? err.message : "Failed to claim resource"
      );
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 transition-transform hover:-translate-y-1">
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">{resource.type}</span>
        <span className="text-xs text-gray-500">{new Date(resource.createdAt).toLocaleDateString()}</span>
      </div>
      <h4 className="font-semibold text-gray-800 text-sm mb-2">{resource.description}</h4>
      <div className="flex items-center gap-4 text-xs text-gray-600 mb-3">
        <span>📦 Qty: {resource.quantity}</span>
        <span>⏱️ Expires: {new Date(resource.expiry).toLocaleDateString()}</span>
        <span className={`px-2 py-0.5 rounded-full ${
          resource.status === "available" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
        }`}>{resource.status}</span>
      </div>
      {claimError && (
        <div className="bg-red-50 text-red-700 rounded-md p-2 text-xs mb-3">
          {claimError}
        </div>
      )}
      <button
        onClick={handleClaim}
        disabled={claiming || resource.status !== "available"}
        className={`text-xs font-medium underline transition-colors ${
          claiming || resource.status !== "available"
            ? "text-gray-400 cursor-not-allowed"
            : "text-primary hover:text-primary-dark"
        }`}
      >
        {claiming ? "Claiming..." : "Claim Resource"}
      </button>
    </div>
  );
}
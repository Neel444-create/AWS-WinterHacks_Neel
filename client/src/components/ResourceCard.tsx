import React from "react";
import type { Resource } from "../types";

export const ResourceCard: React.FC<{ resource: Resource }> = ({ resource }) => {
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
      <button className="text-primary text-xs font-medium underline hover:text-primary-dark">
        Claim Resource
      </button>
    </div>
  );
};
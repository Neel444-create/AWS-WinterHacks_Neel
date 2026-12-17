import React, { useState, useEffect } from "react";
import { listResources } from "../services/api";
import { ResourceCard } from "../components/ResourceCard";
import type { Resource } from "../types";

export const Resources: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>("All");

  useEffect(() => {
    listResources().then((r) => {
      setResources(r);
      setLoading(false);
    });
  }, []);

  const filtered = selectedType === "All"
    ? resources
    : resources.filter((r) => r.type === selectedType);

  const types = [...new Set(resources.map((r) => r.type))];

  return (
    <div className="min-h-screen bg-gray-100">
      <main className="container mx-auto py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Available Resources</h1>

        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setSelectedType("All")}
            className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${selectedType === "All" ? "bg-primary text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
          >
            All
          </button>
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${selectedType === type ? "bg-primary text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-3 p-8 text-center text-gray-400">Loading resources...</div>
          ) : filtered.length === 0 ? (
            <div className="col-span-3 p-8 text-center text-gray-400">No resources available matching your filter.</div>
          ) : (
            filtered.map((resource) => (
              <div key={resource.resourceId} className="col-span-full">
                <ResourceCard resource={resource} />
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};
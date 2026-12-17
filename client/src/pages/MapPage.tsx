import React from "react";
import { MapView } from "../components/MapView";

export const MapPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <main className="container mx-auto py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Community Map</h1>
        <MapView />
      </main>
    </div>
  );
};
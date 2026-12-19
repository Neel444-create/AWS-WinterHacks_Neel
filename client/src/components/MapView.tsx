
import React, { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import { haversineDistance } from "../utils/mapHelpers";
import { listVulnerable, listVolunteers } from "../services/api";
import type { User } from "../types";

export const MapView: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersAdded = useRef(false);

  const [vulnerableUsers, setVulnerableUsers] = useState<User[]>([]);
  const [volunteers, setVolunteers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([listVulnerable(), listVolunteers()])
      .then(([vulnerable, volunteerList]) => {
        if (!cancelled) {
          setVulnerableUsers(vulnerable);
          setVolunteers(volunteerList);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load users");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const createMap = (lat: number, lng: number) => {
      if (!containerRef.current || mapRef.current) return;

      setLocation({ lat, lng });

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: [lng, lat],
        zoom: 12,
      });

      map.addControl(new maplibregl.NavigationControl());
      mapRef.current = map;
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          createMap(
            position.coords.latitude,
            position.coords.longitude
          );
        },
        () => createMap(20.5937, 78.9629),
        { timeout: 8000 }
      );
    } else {
      createMap(20.5937, 78.9629);
    }

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    // Reset so markers are re-added when data changes
    markersAdded.current = false;

    const map = mapRef.current;

    if (!map || loading || !location) return;

    const addMarkers = () => {
      if (markersAdded.current) return;

      new maplibregl.Marker({ color: "#0ea5e9" })
        .setLngLat([location.lng, location.lat])
        .setPopup(new maplibregl.Popup().setText("Your location"))
        .addTo(map);

      vulnerableUsers.forEach((user) => {
        if (user.latitude == null || user.longitude == null) return;

        const distance = haversineDistance(
          { latitude: user.latitude, longitude: user.longitude },
          { latitude: location.lat, longitude: location.lng }
        );

        const popup = new maplibregl.Popup().setText(
          `${user.name} | ${distance.toFixed(1)} km away | Last check-in: ${user.lastCheckin || "Never"}`
        );

        new maplibregl.Marker({ color: "#ef4444" })
          .setLngLat([user.longitude, user.latitude])
          .setPopup(popup)
          .addTo(map);
      });

      volunteers.forEach((volunteer) => {
        if (volunteer.latitude == null || volunteer.longitude == null) return;

        new maplibregl.Marker({ color: "#22c55e" })
          .setLngLat([volunteer.longitude, volunteer.latitude])
          .setPopup(
            new maplibregl.Popup().setText(
              `${volunteer.name} | Volunteer`
            )
          )
          .addTo(map);
      });

      markersAdded.current = true;
    };

    if (map.loaded()) {
      addMarkers();
    } else {
      map.once("load", addMarkers);
    }
  }, [loading, location, vulnerableUsers, volunteers]);

  return (
    <div className="card h-full">
      <div className="flex justify-between items-center mb-2 px-2">
        <h3 className="text-sm font-medium text-gray-700">
          Community Map
        </h3>
        <span className="text-xs font-medium text-gray-500">
          {vulnerableUsers.length} vulnerable users
        </span>
      </div>

      {error && (
        <p className="text-sm text-red-600 p-2">{error}</p>
      )}

      <div ref={containerRef} className="h-80 w-full rounded-lg" />
    </div>
  );
};

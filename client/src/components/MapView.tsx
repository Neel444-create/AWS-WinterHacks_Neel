import React, { useEffect, useState } from "react";
import Maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { haversineDistance } from "../utils/mapHelpers";
import { listVulnerable, listVolunteers } from "../services/api";
import type { User } from "../types";

Maplibregl.accessToken = "";

export const MapView: React.FC = () => {
  const [map, setMap] = useState<Maplibregl.Map | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [vulnerableUsers, setVulnerableUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [volunteerCoords, setVolunteerCoords] = useState<{lat: number; lng: number} | null>(null);

  useEffect(() => {
    if (map && !loading) {
      // Re-center on volunteer location if available
      if (volunteerCoords) {
        map.flyTo({ center: [volunteerCoords.lng, volunteerCoords.lat], zoom: 14 });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, volunteerCoords, loading]);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const [vulnerable, volunteers] = await Promise.all([listVulnerable(), listVolunteers()]);
        setVulnerableUsers(vulnerable);
        setUsers([...vulnerable, ...volunteers]);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  useEffect(() => {
    if (navigator.geolocation && !map) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords;
        setVolunteerCoords({ lat: latitude, lng: longitude });

        const m = new Maplibregl.Map({
          container: "map",
          style: "https://demotiles.maplibre.org/style.json",
          center: [longitude, latitude],
          zoom: 14,
        });

        m.addControl(new Maplibregl.NavigationControl());

        // Add current location marker
        new Maplibregl.Marker({ color: "#0ea5e9" })
          .setLngLat([longitude, latitude])
          .setPopup(new Maplibregl.Popup().setHTML("You are here"))
          .addTo(m);

        // Add vulnerable user markers
        vulnerableUsers.forEach((u) => {
          if (u.latitude && u.longitude) {
            const distance = haversineDistance({ latitude: u.latitude, longitude: u.longitude }, { latitude, longitude });
            new Maplibregl.Marker({ color: "#ef4444" })
              .setLngLat([u.longitude!, u.latitude!])
              .setPopup(
                new Maplibregl.Popup().setHTML(`
                  <div>
                    <strong>${u.name}</strong><br/>
                    <small>${u.role}</small><br/>
                    Distance: ${distance.toFixed(1)} km<br/>
                    Last check-in: ${u.lastCheckin || "Never"}
                  </div>
                `)
              )
              .addTo(m);
          }
        });

        // Add volunteer markers
        volunteers.forEach((v) => {
          if (v.latitude && v.longitude && v.email !== userEmail) {
            new Maplibregl.Marker({ color: "#22c55e" })
              .setLngLat([v.longitude!, v.latitude!])
              .setPopup(
                new Maplibregl.Popup().setHTML(`
                  <div>
                    <strong>${v.name}</strong><br/>
                    Volunteer
                  </div>
                `)
              )
              .addTo(m);
          }
        });

        setMap(m);
      });
    }
    return () => { if (map) map.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  const userEmail = localStorage.getItem("userEmail") || "";

  return (
    <div className="card h-full">
      <div className="flex justify-between items-center mb-2 px-2">
        <h3 className="text-sm font-medium text-gray-700">Community Map</h3>
        <div className="text-xs font-medium text-gray-500">
          {vulnerableUsers.length} vulnerable users nearby
        </div>
      </div>
      <div id="map" className="h-80 w-full rounded-lg" />
    </div>
  );
};
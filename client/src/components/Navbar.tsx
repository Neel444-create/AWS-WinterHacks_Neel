import React from "react";
import { User } from "@aws-amplify/ui-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { LogOut, MapPin, Users, ClipboardList, Package, UserCircle2 } from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow sticky top-0 z-50">
      <div className="container flex justify-between items-center py-3">
        <div className="flex items-center space-x-4">
          <span className="text-xl font-bold text-primary">WinterWarden</span>
          <div className="flex space-x-2 text-sm">
            <button onClick={() => navigate("/")} className="flex items-center gap-1 hover:text-primary">
              <MapPin size={16} /> Map
            </button>
            <button onClick={() => navigate("/checkins")} className="flex items-center gap-1 hover:text-primary">
              <ClipboardList size={16} /> Check-ins
            </button>
            <button onClick={() => navigate("/resources")} className="flex items-center gap-1 hover:text-primary">
              <Package size={16} /> Resources
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {user && (
            <>
              <span className="text-sm text-gray-600">
                {user.getAttributes()["custom:role"] === "volunteer" ? "👷 Volunteer" : "👤 Vulnerable User"}
              </span>
              <button onClick={handleSignOut} className="btn btn-secondary flex items-center gap-1">
                <LogOut size={16} /> Sign out
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};
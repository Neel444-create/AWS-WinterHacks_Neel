
import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { LogOut, MapPin, ClipboardList, Package, UserCircle2 } from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="bg-white shadow sticky top-0 z-50">
      <div className="container flex justify-between items-center py-3">
        <div className="flex items-center gap-4">
          <button
            className="text-xl font-bold text-primary"
            onClick={() => navigate("/")}
          >
            WinterWarden
          </button>

          <div className="flex gap-3 text-sm">
            <button onClick={() => navigate("/map")} className="flex items-center gap-1">
              <MapPin size={16} /> Map
            </button>
            <button onClick={() => navigate("/checkins")} className="flex items-center gap-1">
              <ClipboardList size={16} /> Check-ins
            </button>
            <button onClick={() => navigate("/resources")} className="flex items-center gap-1">
              <Package size={16} /> Resources
            </button>
            <button onClick={() => navigate("/profile")} className="flex items-center gap-1">
              <UserCircle2 size={16} /> Profile
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <>
              <span className="text-sm text-gray-600">
                {user.role === "volunteer" ? "👷 Volunteer" : "👤 Vulnerable User"}
              </span>

              <button
                onClick={handleSignOut}
                className="btn btn-secondary flex items-center gap-1"
              >
                <LogOut size={16} /> Sign out
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export const AuthScreen: React.FC = () => {
  const { signIn, signUp } = useAuth();

  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"volunteer" | "vulnerable">("volunteer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [latInput, setLatInput] = useState("");
  const [lngInput, setLngInput] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignup) {
        const lat = latInput.trim() ? parseFloat(latInput) : undefined;
        const lng = lngInput.trim() ? parseFloat(lngInput) : undefined;
        await signUp({
          name,
          email,
          password,
          phone,
          role,
          latitude: lat,
          longitude: lng,
        });
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <form
        onSubmit={submit}
        className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md space-y-4"
      >
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-primary">WinterWarden</h1>
          <p className="text-gray-500 mt-2">
            Community winter wellness and emergency support
          </p>
        </div>

        <h2 className="text-xl font-semibold text-gray-800">
          {isSignup ? "Create your account" : "Welcome back"}
        </h2>

        {isSignup && (
          <>
            <input
              className="input w-full"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              className="input w-full"
              placeholder="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <select
              className="input w-full"
              value={role}
              onChange={(e) =>
                setRole(e.target.value as "volunteer" | "vulnerable")
              }
            >
              <option value="volunteer">Volunteer</option>
              <option value="vulnerable">Vulnerable Resident</option>
            </select>

            <input
              className="input w-full"
              type="number"
              step="any"
              placeholder="Latitude (optional)"
              value={latInput}
              onChange={(e) => setLatInput(e.target.value)}
            />

            <input
              className="input w-full"
              type="number"
              step="any"
              placeholder="Longitude (optional)"
              value={lngInput}
              onChange={(e) => setLngInput(e.target.value)}
            />
          </>
        )}

        <input
          className="input w-full"
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="input w-full"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        {error && (
          <div className="bg-red-50 text-red-700 rounded-md p-3 text-sm">
            {error}
          </div>
        )}

        <button
          className="btn btn-primary w-full"
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Please wait..."
            : isSignup
              ? "Create account"
              : "Sign in"}
        </button>

        <p className="text-sm text-center text-gray-600">
          {isSignup ? "Already registered?" : "New to WinterWarden?"}{" "}
          <button
            type="button"
            className="text-primary font-semibold"
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
            }}
          >
            {isSignup ? "Sign in" : "Create account"}
          </button>
        </p>
      </form>
    </div>
  );
};

export default AuthScreen;
import { useState, useCallback } from "react";
import { createCheckin } from "../services/api";
import type { Checkin } from "../types";

export const useCheckins = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitCheckin = useCallback(async (data: {
    vulnerableUserId?: string;
    response: string;
    resourceNeed?: string;
    aiSummary?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const result = await createCheckin(data);
      return result;
    } catch (err: any) {
      setError(err.message || "Check-in failed");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { submitCheckin, loading, error };
};
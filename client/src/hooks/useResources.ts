import { useState, useCallback } from "react";
import { listResources, createResource } from "../services/api";
import type { Resource } from "../types";

export const useResources = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);

  const list = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listResources();
      setResources(result);
      return result;
    } catch (err: any) {
      setError(err.message || "Failed to list resources");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const add = useCallback(async (data: {
    type: string;
    description: string;
    quantity?: number;
    latitude?: number;
    longitude?: number;
    expiryHours?: number;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const result = await createResource(data);
      await list(); // refresh
      return result;
    } catch (err: any) {
      setError(err.message || "Failed to create resource");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { resources, loading, error, list, add };
};
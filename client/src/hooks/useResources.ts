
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
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to list resources";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const add = useCallback(
    async (data: {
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
        const result = await createResource({
          ...data,
          quantity: data.quantity ?? 1,
        });

        await list();
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create resource";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [list]
  );

  return { resources, loading, error, list, add };
};

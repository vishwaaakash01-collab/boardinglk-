import { useEffect, useState } from "react";
import api from "../utils/api";

export function useListings(params) {
  const [data, setData] = useState({ listings: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get("/listings", { params })
      .then((res) => {
        if (active) setData(res.data.data);
      })
      .catch((e) => {
        if (active) setError(e);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [JSON.stringify(params)]);

  return { ...data, loading, error };
}

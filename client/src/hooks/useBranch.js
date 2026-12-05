import { useEffect, useState } from "react";
import { getBranchBySlug } from "../services/branchService";

export default function useBranch(branchSlug) {
  //initialize branch states
  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  //retrieve branch information
  useEffect(() => {
    setBranch(null);
    setError("");

    if (!branchSlug) {
      setLoading(false);
      return;
    }

    let ignore = false;

    const fetchBranch = async () => {
      setLoading(true);

      try {
        const data = await getBranchBySlug(branchSlug);

        if (!ignore) {
          setBranch(data);
        }
      } catch (error) {
        if (!ignore) {
          setError(
            error.response?.data?.message ||
              "Unable to retrieve branch details",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchBranch();

    return () => {
      ignore = true;
    };
  }, [branchSlug]);

  return { branch, loading, error };
}

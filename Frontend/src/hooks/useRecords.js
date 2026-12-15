import { useCallback, useEffect, useState } from "react";

import { errorMessage } from "../api/client";
import { listOfficers } from "../api/officers";
import { listSuspects } from "../api/suspects";

// Loads the two record lists the Database screen shows.
export function useRecords() {
  const [suspects, setSuspects] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [suspectRows, officerRows] = await Promise.all([
        listSuspects(),
        // A viewer may not be allowed to read officers; that must not blank
        // the suspect list.
        listOfficers().catch(() => []),
      ]);
      setSuspects(suspectRows);
      setOfficers(officerRows);
    } catch (err) {
      setError(errorMessage(err, "Could not load the records."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load once on mount; `reload` also runs after every write.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);

  return { suspects, officers, loading, error, reload };
}

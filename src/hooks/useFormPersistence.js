import { useState, useEffect } from "react";
import { decryptData } from "../utils/encryption";

export default function useFormPersistence() {
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Scan localStorage for keys starting with 'lendswift_draft_'
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("lendswift_draft_")) {
        try {
          const raw = localStorage.getItem(key);
          if (!raw) continue;
          const parsed = JSON.parse(raw);
          const age = Date.now() - new Date(parsed.timestamp).getTime();
          
          // Draft key is valid if it is under 72 hours old
          if (age <= 72 * 60 * 60 * 1000) {
            setTimeout(() => {
              setDraft({ key, ...parsed });
            }, 0);
            return;
          } else {
            localStorage.removeItem(key); // Automatically purge stale draft
          }
        } catch (e) {
          localStorage.removeItem(key); // Automatically purge corrupted draft metadata
          void e;
        }
      }
    }
  }, []);

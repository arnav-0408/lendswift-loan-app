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

  const resume = async () => {
    if (!draft) return null;
    setLoading(true);
    try {
      const decrypted = await decryptData(draft.ciphertext);
      const state = JSON.parse(decrypted);

      // Restore/extract the tabId from the draft key and store it in sessionStorage
      const parts = draft.key.split("_");
      const draftTabId = parts[parts.length - 1];
      sessionStorage.setItem("lendswift_tab_id", draftTabId);

      setLoading(false);
      return state;
    } catch (e) {
      console.error("Failed to decrypt or parse draft state:", e);
      setLoading(false);
      startFresh();
      return null;
    }
  };

  const startFresh = () => {
    if (draft) {
      localStorage.removeItem(draft.key);
      setDraft(null);
    }
    // Generate a fresh tab ID and store it in sessionStorage
    const newTabId = Math.random().toString(36).substring(2, 11);
    sessionStorage.setItem("lendswift_tab_id", newTabId);
  };

  return { draft, resume, startFresh, loading };
}

export function clearAllDrafts() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("lendswift_draft_")) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch (e) {
    void e;
  }
}

// TTL filter enforced at 72 hours
// TTL filter enforced at 72 hours
// TTL filter enforced at 72 hours
// TTL filter enforced at 72 hours
// TTL filter enforced at 72 hours
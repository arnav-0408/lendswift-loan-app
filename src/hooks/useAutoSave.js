import { useEffect, useRef } from "react";
import { encryptData } from "../utils/encryption";

export default function useAutoSave(formData, currentStep, onSaved, interval = 30000) {
  const timerRef = useRef(null);
  const formDataRef = useRef(formData);
  const currentStepRef = useRef(currentStep);

  // Keep references up to date without triggering the save effect on every minor state change
  useEffect(() => {
    formDataRef.current = formData;
    currentStepRef.current = currentStep;
  }, [formData, currentStep]);

  useEffect(() => {
    const loanType = formDataRef.current?.loanType;
    if (!loanType) return;

    // Reset the debounced timer on any changes to the form state
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(async () => {
      try {
        const stateToSave = {
          formData: formDataRef.current,
          currentStep: currentStepRef.current
        };
        const jsonStr = JSON.stringify(stateToSave);
        const encrypted = await encryptData(jsonStr);

        let tabId = sessionStorage.getItem("lendswift_tab_id");
        if (!tabId) {
          tabId = Math.random().toString(36).substring(2, 11);
          sessionStorage.setItem("lendswift_tab_id", tabId);
        }

        const metadata = {
          version: "1.0",
          timestamp: new Date().toISOString(),
          step: currentStepRef.current,
          loanType
        };

        const payload = {
          ...metadata,
          ciphertext: encrypted
        };

        localStorage.setItem(`lendswift_draft_${loanType}_${tabId}`, JSON.stringify(payload));
        if (onSaved) onSaved(metadata.timestamp);
      } catch (e) {
        console.error("Auto-save execution failed:", e);
      }
    }, interval);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [formData, currentStep, interval, onSaved]);
}

// Auto-save interval tested at 30s
// Auto-save interval tested at 30s
// Auto-save interval tested at 30s
// Auto-save interval tested at 30s
// Auto-save interval tested at 30s
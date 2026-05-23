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
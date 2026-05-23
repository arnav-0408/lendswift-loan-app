import { useState, useEffect, useRef, useCallback } from "react";
import useAutoSave from "../hooks/useAutoSave";
import useFormPersistence from "../hooks/useFormPersistence";

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const INTEREST_RATES = { Personal: 10.5, Home: 8.5, Business: 14 };
const LOAN_LIMITS = { Personal: { min: 50000, max: 1000000 }, Home: { min: 50000, max: 10000000 }, Business: { min: 50000, max: 5000000 } };
const TENURE_RANGES = { Personal: { min: 12, max: 60 }, Home: { min: 60, max: 360 }, Business: { min: 12, max: 120 } };
const LOAN_PURPOSES = {
  Personal: ["Medical Emergency", "Education", "Wedding", "Travel", "Home Renovation", "Debt Consolidation", "Other"],
  Home: ["Purchase", "Construction", "Renovation", "Plot Purchase", "Balance Transfer"],
  Business: ["Working Capital", "Equipment Purchase", "Expansion", "Inventory", "Business Acquisition"]
};
const INDIAN_STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu & Kashmir","Ladakh","Puducherry","Chandigarh","Andaman & Nicobar Islands","Lakshadweep","Dadra & Nagar Haveli","Daman & Diu"];
const VALID_PAN_ENTITY_CHARS = { P: "Individual", C: "Company", H: "HUF", A: "AOP", B: "BOI", G: "Government", J: "Artificial Juridical Person", L: "Local Authority", F: "Firm", T: "Trust" };
const VERHOEFF_D = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
const VERHOEFF_P = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];
const PIN_DATA = {
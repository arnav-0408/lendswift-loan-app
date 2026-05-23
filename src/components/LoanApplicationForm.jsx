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
  // Delhi
  "110001":{"city":"New Delhi","state":"Delhi","po":"Connaught Place"},"110002":{"city":"New Delhi","state":"Delhi","po":"Sansad Marg"},"110003":{"city":"New Delhi","state":"Delhi","po":"Chanakyapuri"},
  // Maharashtra
  "400001":{"city":"Mumbai","state":"Maharashtra","po":"Fort"},"400002":{"city":"Mumbai","state":"Maharashtra","po":"Kalbadevi"},"400003":{"city":"Mumbai","state":"Maharashtra","po":"Masjid"},
  "411001":{"city":"Pune","state":"Maharashtra","po":"Shivajinagar"},"411002":{"city":"Pune","state":"Maharashtra","po":"Sadar Bazar"},
  // Karnataka
  "560001":{"city":"Bengaluru","state":"Karnataka","po":"Cubbon Park"},"560002":{"city":"Bengaluru","state":"Karnataka","po":"Chamarajpet"},"560003":{"city":"Bengaluru","state":"Karnataka","po":"Basavanagudi"},
  // Tamil Nadu
  "600001":{"city":"Chennai","state":"Tamil Nadu","po":"Anna Salai"},"600002":{"city":"Chennai","state":"Tamil Nadu","po":"Park Town"},"600003":{"city":"Chennai","state":"Tamil Nadu","po":"Egmore"},
  // Telangana
  "500001":{"city":"Hyderabad","state":"Telangana","po":"Abids"},"500002":{"city":"Hyderabad","state":"Telangana","po":"Koti"},"500003":{"city":"Hyderabad","state":"Telangana","po":"Sultan Bazar"},
  // West Bengal
  "700001":{"city":"Kolkata","state":"West Bengal","po":"GPO"},"700006":{"city":"Kolkata","state":"West Bengal","po":"Park Street"},
  // Gujarat
  "380001":{"city":"Ahmedabad","state":"Gujarat","po":"Bhadra"},"380002":{"city":"Ahmedabad","state":"Gujarat","po":"Ellis Bridge"},
  // Rajasthan
  "302001":{"city":"Jaipur","state":"Rajasthan","po":"Collectorate"},"302002":{"city":"Jaipur","state":"Rajasthan","po":"Sindhi Camp"},
  // Uttar Pradesh
  "226001":{"city":"Lucknow","state":"Uttar Pradesh","po":"Hazratganj"},"226002":{"city":"Lucknow","state":"Uttar Pradesh","po":"Aminabad"},
  "201301":{"city":"Noida","state":"Uttar Pradesh","po":"Sector 15"},
  // Bihar
  "800001":{"city":"Patna","state":"Bihar","po":"GPO"},"800002":{"city":"Patna","state":"Bihar","po":"Boring Road"},
  // Kerala
  "682001":{"city":"Kochi","state":"Kerala","po":"Ernakulam"},"682002":{"city":"Kochi","state":"Kerala","po":"Mattancherry"},
  // Haryana
  "122001":{"city":"Gurugram","state":"Haryana","po":"Civil Lines"},"122002":{"city":"Gurugram","state":"Haryana","po":"DLF Phase 1"},
  // Chandigarh
  "160001":{"city":"Chandigarh","state":"Chandigarh","po":"Sector 17"},
  // Madhya Pradesh
  "462001":{"city":"Bhopal","state":"Madhya Pradesh","po":"GPO"},
  "452001":{"city":"Indore","state":"Madhya Pradesh","po":"GPO"},
  // Andhra Pradesh
  "520001":{"city":"Vijayawada","state":"Andhra Pradesh","po":"GPO"},
  "530001":{"city":"Visakhapatnam","state":"Andhra Pradesh","po":"GPO"},
  // Punjab
  "141001":{"city":"Ludhiana","state":"Punjab","po":"GPO"},
  "143001":{"city":"Amritsar","state":"Punjab","po":"GPO"},
  // Odisha
  "751001":{"city":"Bhubaneswar","state":"Odisha","po":"GPO"},
  // Assam
  "781001":{"city":"Guwahati","state":"Assam","po":"GPO"},
  // Jharkhand
  "834001":{"city":"Ranchi","state":"Jharkhand","po":"GPO"},
  // Chhattisgarh
  "492001":{"city":"Raipur","state":"Chhattisgarh","po":"GPO"},
  // Uttarakhand
  "248001":{"city":"Dehradun","state":"Uttarakhand","po":"GPO"},
  // Himachal Pradesh
  "171001":{"city":"Shimla","state":"Himachal Pradesh","po":"GPO"},
  // Goa
  "403001":{"city":"Panaji","state":"Goa","po":"GPO"},
  // Jammu & Kashmir
  "180001":{"city":"Jammu","state":"Jammu & Kashmir","po":"GPO"},"190001":{"city":"Srinagar","state":"Jammu & Kashmir","po":"GPO"},
  // Puducherry
  "605001":{"city":"Puducherry","state":"Puducherry","po":"GPO"},
  // Tripura
  "799001":{"city":"Agartala","state":"Tripura","po":"GPO"},
  // Manipur
  "795001":{"city":"Imphal","state":"Manipur","po":"GPO"},
  // Meghalaya
  "793001":{"city":"Shillong","state":"Meghalaya","po":"GPO"},
  // Nagaland
  "797001":{"city":"Kohima","state":"Nagaland","po":"GPO"},
  // Mizoram
  "796001":{"city":"Aizawl","state":"Mizoram","po":"GPO"},
  // Arunachal Pradesh
  "791001":{"city":"Itanagar","state":"Arunachal Pradesh","po":"GPO"},
  // Sikkim
  "737101":{"city":"Gangtok","state":"Sikkim","po":"GPO"},
  // Andaman & Nicobar
  "744101":{"city":"Port Blair","state":"Andaman & Nicobar Islands","po":"GPO"},
  // Lakshadweep
  "682555":{"city":"Kavaratti","state":"Lakshadweep","po":"GPO"},
  // Dadra & Nagar Haveli
  "396230":{"city":"Silvassa","state":"Dadra & Nagar Haveli","po":"GPO"},
  // Daman & Diu
  "396210":{"city":"Daman","state":"Daman & Diu","po":"GPO"},
  // Ladakh
  "194101":{"city":"Leh","state":"Ladakh","po":"GPO"}
};

// ─── UTILITIES ───────────────────────────────────────────────────────────────
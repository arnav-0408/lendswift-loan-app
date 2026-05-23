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
function verhoeffCheck(num) {
  const digits = String(num).split("").map(Number).reverse();
  let c = 0;
  for (let i = 0; i < digits.length; i++) c = VERHOEFF_D[c][VERHOEFF_P[i % 8][digits[i]]];
  return c === 0;
}
function validatePAN(pan, loanType) {
  if (!pan || pan.length !== 10) return "PAN must be 10 characters";
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) return "PAN format must be AAAAA9999A";
  const entityChar = pan[3];
  if (!VALID_PAN_ENTITY_CHARS[entityChar]) return `PAN 4th character '${entityChar}' is not a valid entity type (P for Individual, C for Company, etc.)`;
  if (loanType === "Business") { if (!["P","C","F"].includes(entityChar)) return "Business loans require PAN with entity type P, C, or F"; }
  else { if (entityChar !== "P") return "Personal/Home loans require PAN with entity type P (Individual)"; }
  return null;
}
function validateAadhaar(aadhaar) {
  if (!aadhaar || aadhaar.length !== 12) return "Aadhaar must be 12 digits";
  if (!/^\d{12}$/.test(aadhaar)) return "Aadhaar must contain only digits";
  if (!verhoeffCheck(aadhaar)) return "Invalid Aadhaar number (checksum failed)";
  return null;
}
function formatINR(num) {
  if (!num) return "₹0";
  return "₹" + Number(num).toLocaleString("en-IN");
}
function calcEMI(principal, annualRate, tenureMonths) {
  const r = annualRate / 12 / 100;
  const n = tenureMonths;
  if (r === 0) return principal / n;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}
function calcAge(dob) {
  if (!dob) return 0;
  const today = new Date();
  const parts = dob.split("-");
  if (parts.length !== 3) return 0;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const birth = new Date(year, month, day);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}
function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
  });
}
function maskValue(val, showLast = 4) {
  if (!val) return "";
  const s = String(val);
  if (s.length <= showLast) return s;
  return "*".repeat(s.length - showLast) + s.slice(-showLast);
}
function needsStep6(formData) {
  const { loanType, loanAmount } = formData;
  const amt = parseFloat(loanAmount) || 0;
  if (loanType === "Home") return true;
  if (loanType === "Personal" && amt > 500000) return true;
  if (loanType === "Business" && amt > 2000000) return true;
  return false;
}
function getRequiredDocs(formData) {
  const { loanType, employmentType, panVerified } = formData;
  const docs = [];
  if (!panVerified) docs.push({ id: "pan_card", label: "PAN Card Copy", formats: ["PDF","JPG","PNG"], maxMB: 5 });
  docs.push({ id: "aadhaar_front", label: "Aadhaar Card (Front)", formats: ["PDF","JPG","PNG"], maxMB: 5 });
  docs.push({ id: "aadhaar_back", label: "Aadhaar Card (Back)", formats: ["PDF","JPG","PNG"], maxMB: 5 });
  docs.push({ id: "bank_statement", label: "Bank Statement (Last 6 months)", formats: ["PDF"], maxMB: 10 });
  docs.push({ id: "photograph", label: "Passport Size Photograph", formats: ["JPG","PNG"], maxMB: 2 });
  if (employmentType === "Salaried") docs.push({ id: "salary_slips", label: "Salary Slips (Last 3 months)", formats: ["PDF"], maxMB: 5 });
  if (["Self-Employed","Business Owner"].includes(employmentType)) docs.push({ id: "itr", label: "ITR (Last 2 years)", formats: ["PDF"], maxMB: 5 });
  if (loanType === "Home") docs.push({ id: "property_docs", label: "Property Documents", formats: ["PDF"], maxMB: 10 });
  if (loanType === "Business") {
    docs.push({ id: "business_reg", label: "Business Registration Certificate", formats: ["PDF"], maxMB: 5 });
    docs.push({ id: "gst_returns", label: "GST Returns (Last 4 quarters)", formats: ["PDF"], maxMB: 5 });
  }
  return docs;
}

// ─── FORM FIELD COMPONENTS ────────────────────────────────────────────────────
function Field({ id, label, error, required, children, hint }) {
  const errorId = error && id ? `${id}-error` : undefined;
  return (
    <div style={{ marginBottom: 18 }}>
      {label && <label htmlFor={id} style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>
        {label} {required && <span style={{ color: "#E74C3C" }}>*</span>}
      </label>}
      {children}
      {hint && !error && <p style={{ fontSize: 12, color: "var(--color-text-tertiary)", marginTop: 4 }}>{hint}</p>}
      {error && <p id={errorId} role="alert" aria-live="polite" style={{ fontSize: 12, color: "#E74C3C", marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
        <i className="ti ti-alert-circle" style={{ fontSize: 13 }} aria-hidden="true" /> {error}
      </p>}
    </div>
  );
}

function Input({ id, value, onChange, onBlur, placeholder, type = "text", error, maxLength, disabled, autoComplete, ...rest }) {
  return (
    <input id={id} type={type} value={value || ""} onChange={e => onChange(e.target.value)} onBlur={onBlur}
      placeholder={placeholder} maxLength={maxLength} disabled={disabled} autoComplete={autoComplete}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
      className="form-input"
      style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", fontSize: 14,
        border: `1px solid ${error ? "#E74C3C" : "var(--color-border-secondary)"}`,
        borderRadius: 8, background: "var(--color-background-primary)", color: "var(--color-text-primary)",
        transition: "border-color 0.15s" }}
      {...rest} />
  );
}

function Select({ id, value, onChange, options, error, placeholder }) {
  return (
    <select id={id} value={value || ""} onChange={e => onChange(e.target.value)}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
      className="form-select"
      style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", fontSize: 14,
        border: `1px solid ${error ? "#E74C3C" : "var(--color-border-secondary)"}`,
        borderRadius: 8, background: "var(--color-background-primary)", color: value ? "var(--color-text-primary)" : "var(--color-text-tertiary)" }}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o => <option key={o.value || o} value={o.value || o}>{o.label || o}</option>)}
    </select>
  );
}

function RadioGroup({ name, value, onChange, options, error }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }} role="radiogroup" aria-invalid={!!error}>
      {options.map((opt, idx) => {
        const optionId = `${name}-${opt.value}-${idx}`;
        return (
          <label key={opt.value} htmlFor={optionId} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px",
            border: `1px solid ${value === opt.value ? "#1F4E79" : "var(--color-border-secondary)"}`,
            borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: value === opt.value ? 500 : 400,
            color: value === opt.value ? "#1F4E79" : "var(--color-text-primary)",
            background: value === opt.value ? "#E8F0F8" : "var(--color-background-primary)", transition: "all 0.15s" }}>
            <input type="radio" id={optionId} name={name} value={opt.value} checked={value === opt.value} onChange={() => onChange(opt.value)}
              style={{ accentColor: "#1F4E79" }} />
            {opt.icon && <i className={`ti ti-${opt.icon}`} style={{ fontSize: 16 }} aria-hidden="true" />}
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}

function Checkbox({ id, checked, onChange, label, error }) {
  return (
    <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
      <input id={id} type="checkbox" checked={checked || false} onChange={e => onChange(e.target.checked)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        style={{ marginTop: 2, accentColor: "#1F4E79", width: 16, height: 16, flexShrink: 0 }} />
      <span style={{ fontSize: 13, color: error ? "#E74C3C" : "var(--color-text-primary)", lineHeight: 1.5 }}>{label}</span>
    </label>
  );
}

function CurrencyInput({ id, value, onChange, onBlur, error, placeholder }) {
  const display = value ? Number(value).toLocaleString("en-IN") : "";
  return (
    <div style={{ position: "relative" }}>
      <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "var(--color-text-secondary)", fontWeight: 500 }}>₹</span>
      <input id={id} type="text" value={display}
        onChange={e => { const raw = e.target.value.replace(/[^0-9]/g, ""); onChange(raw); }}
        onBlur={onBlur} placeholder={placeholder || "0"}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="form-input"
        style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px 9px 28px", fontSize: 14,
          border: `1px solid ${error ? "#E74C3C" : "var(--color-border-secondary)"}`,
          borderRadius: 8, background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
    </div>
  );
}

// ─── VERIFICATION BADGE ───────────────────────────────────────────────────────
function VerificationInput({ id, value, onChange, onBlur, label, type, loanType, onVerified, error, masked }) {
  const [status, setStatus] = useState("idle"); // idle | verifying | verified | failed
  const [verifyError, setVerifyError] = useState(null);

  const runVerification = async (val) => {
    let validationError;
    if (type === "PAN") validationError = validatePAN(val?.toUpperCase(), loanType);
    else validationError = validateAadhaar(val);
    if (validationError) { setStatus("failed"); setVerifyError(validationError); onVerified(false); return; }
    setStatus("verifying"); setVerifyError(null);
    await new Promise(r => setTimeout(r, 1500));
    setStatus("verified"); onVerified(true);
  };

  return (
    <div>
      <label htmlFor={id} style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>
        {label} <span style={{ color: "#E74C3C" }}>*</span>
      </label>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <div style={{ flex: 1, position: "relative" }}>
          <input id={id} type="text" value={masked && status === "verified" ? maskValue(value) : (value || "")}
            onChange={e => { const v = type === "PAN" ? e.target.value.toUpperCase() : e.target.value.replace(/\D/g,""); onChange(v); setStatus("idle"); onVerified(false); }}
            onBlur={e => { if (value) runVerification(value); onBlur && onBlur(e); }}
            maxLength={type === "PAN" ? 10 : 12} placeholder={type === "PAN" ? "ABCDE1234F" : "Enter 12-digit number"}
            aria-invalid={!!(verifyError || error)}
            aria-describedby={(verifyError || error) ? `${id}-error` : undefined}
            className="form-input"
            style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", fontSize: 14, fontFamily: "monospace",
              border: `1px solid ${status === "verified" ? "#27AE60" : status === "failed" ? "#E74C3C" : "var(--color-border-secondary)"}`,
              borderRadius: 8, background: "var(--color-background-primary)", color: "var(--color-text-primary)", letterSpacing: 1 }} />
        </div>
        <div style={{ width: 90, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500 }}>
          {status === "verifying" && <span style={{ color: "#F39C12", display: "flex", alignItems: "center", gap: 4 }}>
            <i className="ti ti-loader-2" style={{ fontSize: 14, animation: "spin 1s linear infinite" }} aria-hidden="true" /> Checking
          </span>}
          {status === "verified" && <span style={{ color: "#27AE60", display: "flex", alignItems: "center", gap: 4 }}>
            <i className="ti ti-circle-check-filled" style={{ fontSize: 16 }} aria-hidden="true" /> Verified
          </span>}
          {status === "failed" && <span style={{ color: "#E74C3C", display: "flex", alignItems: "center", gap: 4 }}>
            <i className="ti ti-circle-x" style={{ fontSize: 16 }} aria-hidden="true" /> Failed
          </span>}
          {status === "idle" && value && <button onClick={() => runVerification(value)} style={{ fontSize: 11, padding: "4px 8px", borderRadius: 6, border: "1px solid #1F4E79", color: "#1F4E79", background: "transparent", cursor: "pointer" }}>Verify</button>}
        </div>
      </div>
      {(verifyError || error) && <p id={`${id}-error`} role="alert" aria-live="polite" style={{ fontSize: 12, color: "#E74C3C", marginTop: 4 }}>{verifyError || error}</p>}
    </div>
  );
}

// ─── FILE UPLOAD ──────────────────────────────────────────────────────────────
function FileUpload({ docId, label, formats, maxMB, value = [], onChange }) {
  const inputRef = useRef();
  const [error, setError] = useState(null);
  const [compressing, setCompressing] = useState(false);

  const compressImage = (file) => new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxW = 1200;
      const ratio = Math.min(maxW / img.width, 1);
      canvas.width = img.width * ratio;
      canvas.height = img.height * ratio;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const tryQuality = (q) => {
        canvas.toBlob(blob => {
          if (blob.size > 2 * 1024 * 1024 && q > 0.3) tryQuality(q - 0.1);
          else { URL.revokeObjectURL(url); resolve({ blob, originalSize: file.size, compressedSize: blob.size }); }
        }, "image/jpeg", q);
      };
      tryQuality(0.7);
    };
    img.src = url;
  });

  const handleFile = async (file) => {
    setError(null);
    const ext = file.name.split(".").pop().toUpperCase();
    if (!formats.includes(ext)) { setError(`Only ${formats.join(", ")} files allowed`); return; }
    if (file.size > maxMB * 1024 * 1024) { setError(`File must be under ${maxMB}MB`); return; }
    
    let newFileObj;
    if (["JPG","JPEG","PNG"].includes(ext)) {
      setCompressing(true);
      const result = await compressImage(file);
      setCompressing(false);
      const compFile = new File([result.blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
      newFileObj = { file: compFile, name: file.name, originalSize: result.originalSize, compressedSize: result.compressedSize, preview: URL.createObjectURL(result.blob), isPDF: false };
    } else {
      newFileObj = { file, name: file.name, originalSize: file.size, compressedSize: file.size, preview: null, isPDF: true };
    }
    
    onChange([...value, newFileObj]);
  };

  const removeFile = (index) => {
    const newVal = value.filter((_, i) => i !== index);
    onChange(newVal.length > 0 ? newVal : null);
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
        {value && value.length > 0 ? <i className="ti ti-circle-check-filled" style={{ color: "#27AE60", fontSize: 14 }} aria-hidden="true" /> : <i className="ti ti-file-upload" style={{ fontSize: 14, color: "var(--color-text-tertiary)" }} aria-hidden="true" />}
        {label}
        <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>({formats.join("/")} · max {maxMB}MB · up to 3 files)</span>
      </div>

      {value && value.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 8 }}>
          {value.map((fileObj, idx) => (
            <div key={`${docId}-${idx}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "#F0FAF4", border: "1px solid #27AE60", borderRadius: 8 }}>
              {fileObj.preview ? <img src={fileObj.preview} style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 4 }} alt="preview" /> :
                <i className="ti ti-file-type-pdf" style={{ fontSize: 28, color: "#E74C3C" }} aria-hidden="true" />}
              <div style={{ flex: 1, fontSize: 12, overflow: "hidden" }}>
                <p style={{ margin: 0, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fileObj.name}</p>
                {fileObj.originalSize !== fileObj.compressedSize ? (
                  <p style={{ margin: 0, color: "#27AE60" }}>Compressed: {(fileObj.originalSize/1024).toFixed(0)}KB → {(fileObj.compressedSize/1024).toFixed(0)}KB</p>
                ) : (
                  <p style={{ margin: 0, color: "var(--color-text-tertiary)" }}>Size: {(fileObj.originalSize/1024).toFixed(0)}KB</p>
                )}
              </div>
              <button onClick={() => removeFile(idx)} style={{ background: "none", border: "none", cursor: "pointer", color: "#E74C3C", padding: 4 }} aria-label={`Remove file ${fileObj.name}`}>
                <i className="ti ti-x" style={{ fontSize: 16 }} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {(!value || value.length < 3) && (
        <div onClick={() => inputRef.current?.click()}
          onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); inputRef.current?.click(); } }}
          tabIndex={0}
          role="button"
          aria-label={`Upload file for ${label}`}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
          className="form-input"
          style={{ border: "1.5px dashed var(--color-border-secondary)", borderRadius: 8, padding: "12px 16px", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 10, background: "var(--color-background-secondary)", transition: "border-color 0.15s" }}>
          {compressing ? <i className="ti ti-loader-2" style={{ fontSize: 20, color: "#1F4E79", animation: "spin 1s linear infinite" }} aria-hidden="true" /> :
            <i className="ti ti-cloud-upload" style={{ fontSize: 20, color: "var(--color-text-tertiary)" }} aria-hidden="true" />}
          <span style={{ fontSize: 13, color: "var(--color-text-tertiary)" }}>
            {compressing ? "Compressing..." : `Click to upload or drag & drop file ${value ? value.length + 1 : 1} of 3`}
          </span>
          <input ref={inputRef} type="file" accept={formats.map(f => f === "PDF" ? ".pdf" : f === "JPG" ? ".jpg,.jpeg" : `.${f.toLowerCase()}`).join(",")}
            onChange={e => { if (e.target.files[0]) handleFile(e.target.files[0]); }} style={{ display: "none" }} />
        </div>
      )}
      {error && <p style={{ fontSize: 12, color: "#E74C3C", marginTop: 4 }}>{error}</p>}
    </div>
  );
}

// ─── SIGNATURE PAD ────────────────────────────────────────────────────────────
function SignaturePad({ value, onChange }) {
  const canvasRef = useRef();
  const [drawing, setDrawing] = useState(false);
  const [isEmpty, setIsEmpty] = useState(!value);
  const [isBlurred, setIsBlurred] = useState(false);
  const lastPos = useRef(null);

  useEffect(() => {
    const handleBlur = () => setIsBlurred(true);
    const handleFocus = () => setIsBlurred(false);

    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  useEffect(() => {
    if (value && canvasRef.current) {
      const img = new Image();
      img.onload = () => {
        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        ctx.drawImage(img, 0, 0);
        setIsEmpty(false);
      };
      img.src = value;
    }
  }, [value]);

  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches?.[0];
    return { x: (touch ? touch.clientX : e.clientX) - rect.left, y: (touch ? touch.clientY : e.clientY) - rect.top };
  };

  const startDraw = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = "#1F4E79"; ctx.lineWidth = 2; ctx.lineCap = "round";
    const pos = getPos(e, canvas);
    ctx.beginPath(); ctx.moveTo(pos.x, pos.y);
    lastPos.current = pos;
    setDrawing(true); setIsEmpty(false);
  };
  const draw = (e) => {
    if (!drawing) return; e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const pos = getPos(e, canvas);
    ctx.beginPath(); ctx.moveTo(lastPos.current.x, lastPos.current.y); ctx.lineTo(pos.x, pos.y); ctx.stroke();
    lastPos.current = pos;
  };
  const endDraw = () => {
    if (!drawing) return; setDrawing(false);
    onChange(canvasRef.current.toDataURL("image/png"));
  };
  const clear = () => {
    const canvas = canvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    setIsEmpty(true); onChange(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      clear();
    }
  };

  return (
    <div>
      <div style={{ border: "1px solid var(--color-border-secondary)", borderRadius: 8, overflow: "hidden", background: "#FAFAFA", position: "relative" }}>
        <canvas ref={canvasRef} width={520} height={120}
          onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw}
          onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw}
          tabIndex={0} onKeyDown={handleKeyDown}
          aria-label="Signature drawing pad. Use mouse or touch to draw. Press space or backspace to clear."
          style={{ display: "block", width: "100%", touchAction: "none", cursor: "crosshair" }} />
        {isEmpty && <p style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", color: "var(--color-text-tertiary)", fontSize: 13, pointerEvents: "none", margin: 0 }}>Draw your signature here</p>}
        {isBlurred && (
          <div style={{
            position: "absolute",
            inset: 0,
            background: "rgba(240, 240, 240, 0.95)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            zIndex: 10,
            gap: 6
          }}>
            <i className="ti ti-shield-lock" style={{ fontSize: 24, color: "#1F4E79" }} aria-hidden="true" />
            <span style={{ fontSize: 12, fontWeight: 500, color: "#1F4E79" }}>Security Mask Active</span>
          </div>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
        <span style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>Use mouse or touch to sign</span>
        <button onClick={clear} style={{ fontSize: 12, padding: "4px 12px", borderRadius: 6, border: "1px solid var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)" }}>
          <i className="ti ti-trash" style={{ fontSize: 12 }} aria-hidden="true" /> Clear
        </button>
      </div>
    </div>
  );
}

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
function ProgressBar({ steps, currentStep }) {
  const pct = Math.round(((currentStep) / steps.length) * 100);
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>Step {currentStep + 1} of {steps.length}</span>
        <span style={{ fontSize: 12, fontWeight: 500, color: "#1F4E79" }}>{pct}% complete</span>
      </div>
      <div style={{ height: 4, background: "var(--color-background-tertiary)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `dots-pct}%`, background: "linear-gradient(90deg, #1F4E79, #27AE60)", borderRadius: 2, transition: "width 0.4s ease" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, gap: 2, overflowX: "auto", paddingBottom: 4 }}>
        {steps.map((s, i) => {
          const isDone = i < currentStep;
          const isActive = i === currentStep;
          return (
            <div key={`step-${i}`} style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 0, flex: "1 1 0", position: "relative" }}>
              {i < steps.length - 1 && (
                <div style={{ position: "absolute", top: 14, left: "50%", width: "100%", height: 2,
                  background: isDone ? "#27AE60" : "var(--color-border-secondary)", zIndex: 0 }} />
              )}
              <div style={{ width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 600, flexShrink: 0, position: "relative", zIndex: 1,
                background: isDone ? "#27AE60" : isActive ? "#1F4E79" : "var(--color-background-primary)",
                color: isDone || isActive ? "#fff" : "var(--color-text-tertiary)",
                border: `2px solid ${isDone ? "#27AE60" : isActive ? "#1F4E79" : "var(--color-border-secondary)"}`,
                transition: "all 0.3s",
                boxShadow: isActive ? "0 0 0 3px rgba(31,78,121,0.15)" : "none" }}>
                {isDone ? (
                  <i className="ti ti-check" style={{ fontSize: 11 }} aria-hidden="true" />
                ) : (
                  <span>{i + 1}</span>
                )}
              </div>
              <span style={{ fontSize: 9, marginTop: 4, textAlign: "center", lineHeight: 1.2,
                color: isActive ? "#1F4E79" : isDone ? "#27AE60" : "var(--color-text-tertiary)",
                fontWeight: isActive ? 600 : 400,
                maxWidth: 56, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
                {s}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── STEP COMPONENTS ──────────────────────────────────────────────────────────
function Step1({ data, errors, onChange, onBlur }) {
  const loanType = data.loanType;
  const limits = loanType ? LOAN_LIMITS[loanType] : null;
  const tenures = loanType ? TENURE_RANGES[loanType] : null;
  const purposes = loanType ? LOAN_PURPOSES[loanType] : [];
  
  const age = data.dob ? calcAge(data.dob) : 0;
  const maxTenureFromAge = age > 0 ? (65 - age) * 12 : Infinity;
  const allowedMaxTenure = tenures ? Math.min(tenures.max, maxTenureFromAge) : 0;
  
  const tenureOptions = tenures ? Array.from({ length: Math.ceil((tenures.max - tenures.min) / 12) + 1 }, (_, i) => { const v = tenures.min + i * 12; return { value: String(v), label: `${v} months (${(v/12).toFixed(1)} yrs)` }; }).filter(opt => parseInt(opt.value, 10) <= allowedMaxTenure) : [];

  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4, color: "var(--color-text-primary)" }}>Loan Details</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24 }}>Select the type and details of loan you're applying for</p>
      
      <Field id="loanType" label="Loan Type" error={errors.loanType} required>
        <RadioGroup name="loanType" value={data.loanType} onChange={v => onChange("loanType", v)} error={errors.loanType}
          options={[{ value: "Personal", label: "Personal", icon: "user" }, { value: "Home", label: "Home", icon: "home" }, { value: "Business", label: "Business", icon: "building-store" }]} />
      </Field>
      
      {loanType && <>
        <Field id="loanAmount" label={`Loan Amount (${formatINR(limits.min)} – ${formatINR(limits.max)})`} error={errors.loanAmount} required>
          <CurrencyInput id="loanAmount" value={data.loanAmount} onChange={v => onChange("loanAmount", v)} onBlur={() => onBlur("loanAmount")} error={errors.loanAmount} placeholder={String(limits.min)} />
        </Field>
        <Field id="loanTenure" label="Loan Tenure" error={errors.loanTenure} required>
          <Select id="loanTenure" value={data.loanTenure} onChange={v => onChange("loanTenure", v)} options={tenureOptions} placeholder="Select tenure" error={errors.loanTenure} />
        </Field>
        <Field id="loanPurpose" label="Loan Purpose" error={errors.loanPurpose} required>
          <Select id="loanPurpose" value={data.loanPurpose} onChange={v => onChange("loanPurpose", v)} options={purposes} placeholder="Select purpose" error={errors.loanPurpose} />
        </Field>
        <Field id="referralCode" label="Referral Code" hint="Optional – 6 to 10 alphanumeric characters">
          <Input id="referralCode" value={data.referralCode} onChange={v => onChange("referralCode", v)} placeholder="e.g. FRIEND2024" maxLength={10} />
        </Field>
      </>}
    </div>
  );
}

function Step2({ data, errors, onChange, onBlur }) {
  const maxDOB = new Date(new Date().setFullYear(new Date().getFullYear() - 21)).toISOString().split("T")[0];
  const minDOB = new Date(new Date().setFullYear(new Date().getFullYear() - 65)).toISOString().split("T")[0];
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Personal Information</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24 }}>Please enter your personal details as per your PAN card</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <div style={{ gridColumn: "1/-1" }}>
          <Field id="fullName" label="Full Name (as per PAN)" error={errors.fullName} required>
            <Input id="fullName" value={data.fullName} onChange={v => onChange("fullName", v)} onBlur={() => onBlur("fullName")} error={errors.fullName} placeholder="As printed on your PAN card" autoComplete="given-name" />
          </Field>
        </div>
        <Field id="dob" label="Date of Birth" error={errors.dob} required>
          <Input id="dob" type="date" value={data.dob} onChange={v => onChange("dob", v)} onBlur={() => onBlur("dob")} error={errors.dob} max={maxDOB} min={minDOB} />
        </Field>
        <Field id="gender" label="Gender" error={errors.gender} required>
          <Select id="gender" value={data.gender} onChange={v => onChange("gender", v)} options={["Male","Female","Other"]} placeholder="Select" error={errors.gender} />
        </Field>
        <Field id="maritalStatus" label="Marital Status" error={errors.maritalStatus} required>
          <Select id="maritalStatus" value={data.maritalStatus} onChange={v => onChange("maritalStatus", v)} options={["Single","Married","Divorced","Widowed"]} placeholder="Select" error={errors.maritalStatus} />
        </Field>
        <Field id="fatherName" label="Father's Name" error={errors.fatherName} required>
          <Input id="fatherName" value={data.fatherName} onChange={v => onChange("fatherName", v)} onBlur={() => onBlur("fatherName")} error={errors.fatherName} placeholder="Father's full name" />
        </Field>
        <Field id="motherName" label="Mother's Name" error={errors.motherName} required>
          <Input id="motherName" value={data.motherName} onChange={v => onChange("motherName", v)} onBlur={() => onBlur("motherName")} error={errors.motherName} placeholder="Mother's full name" />
        </Field>
        <div style={{ gridColumn: "1/-1" }}>
          <Field id="email" label="Email Address" error={errors.email} required>
            <Input id="email" type="email" value={data.email} onChange={v => onChange("email", v)} onBlur={() => onBlur("email")} error={errors.email} placeholder="your@email.com" autoComplete="email" />
          </Field>
        </div>
        <Field id="mobile" label="Mobile Number" error={errors.mobile} required hint="10-digit mobile starting with 6-9">
          <Input id="mobile" type="tel" value={data.mobile} onChange={v => onChange("mobile", v.replace(/\D/g,""))} onBlur={() => onBlur("mobile")} error={errors.mobile} placeholder="9876543210" maxLength={10} autoComplete="tel" />
        </Field>
        <Field id="altMobile" label="Alternate Mobile" error={errors.altMobile} hint="Optional – 10-digit starting with 6-9">
          <Input id="altMobile" type="tel" value={data.altMobile} onChange={v => onChange("altMobile", v.replace(/\D/g,""))} onBlur={() => onBlur("altMobile")} error={errors.altMobile} placeholder="Alternative number" maxLength={10} />
        </Field>
      </div>
    </div>
  );
}

function Step3({ data, errors, onChange, onVerified }) {
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Identity Verification (KYC)</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24 }}>Your identity will be verified digitally for compliance</p>
      <div style={{ marginBottom: 18 }}>
        <VerificationInput id="pan" value={data.pan} onChange={v => onChange("pan", v)} label="PAN Number" type="PAN" loanType={data.loanType}
          onVerified={v => { onChange("panVerified", v); onVerified("pan", v); }} error={errors.pan} masked={true} />
      </div>
      <div style={{ marginBottom: 18 }}>
        <VerificationInput id="aadhaar" value={data.aadhaar} onChange={v => onChange("aadhaar", v)} label="Aadhaar Number" type="Aadhaar"
          onVerified={v => { onChange("aadhaarVerified", v); onVerified("aadhaar", v); }} error={errors.aadhaar} masked={true} />
      </div>
      <Field id="aadhaarConsent" error={errors.aadhaarConsent}>
        <Checkbox id="aadhaarConsent" checked={data.aadhaarConsent} onChange={v => onChange("aadhaarConsent", v)} error={errors.aadhaarConsent}
          label="I consent to my Aadhaar data being used for verification as per the Aadhaar Act, 2016. I understand this is voluntary." />
      </Field>
      <Field id="voterId" label="Voter ID" hint="Optional – 3 letters + 7 digits">
        <Input id="voterId" value={data.voterId} onChange={v => onChange("voterId", v.toUpperCase())} placeholder="ABC1234567" maxLength={10} />
      </Field>
      {data.loanType === "Home" && parseFloat(data.loanAmount) > 5000000 && (
        <Field id="passport" label="Passport Number" hint="Required for Home Loan above ₹50L">
          <Input id="passport" value={data.passport} onChange={v => onChange("passport", v.toUpperCase())} placeholder="A1234567" maxLength={8} />
        </Field>
      )}
      <div style={{ background: "#FFF9E6", border: "1px solid #F39C12", borderRadius: 8, padding: 12, fontSize: 12, color: "#856404" }}>
        <i className="ti ti-info-circle" style={{ fontSize: 13 }} aria-hidden="true" /> Your PAN and Aadhaar data is encrypted and processed in compliance with RBI guidelines.
      </div>
    </div>
  );
}

function Step4({ data, errors, onChange, onBlur }) {
  const [pinLoading, setPinLoading] = useState(false);
  const lookupPIN = async (pin) => {
    if (!pin || pin.length !== 6) return;
    setPinLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const result = PIN_DATA[pin];
    if (result) {
      onChange("currentCity", result.city);
      onChange("currentState", result.state);
      onChange("currentPO", result.po);
    } else {
      onChange("currentPO", "");
    }
    setPinLoading(false);
  };

  const lookupPermPIN = async (pin) => {
    if (!pin || pin.length !== 6) return;
    const result = PIN_DATA[pin];
    if (result) {
      onChange("permCity", result.city);
      onChange("permState", result.state);
    }
  };

  const currentPinMismatch = data.currentPIN && PIN_DATA[data.currentPIN] && PIN_DATA[data.currentPIN].state !== data.currentState;
  const permPinMismatch = !data.sameAsPermanent && data.permPIN && PIN_DATA[data.permPIN] && PIN_DATA[data.permPIN].state !== data.permState;

  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Address Information</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24 }}>Enter your current and permanent address details</p>
      <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16, marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 16, color: "#1F4E79" }}>Current Address</h3>
        <Field id="currentAddr1" label="Address Line 1" error={errors.currentAddr1} required>
          <Input id="currentAddr1" value={data.currentAddr1} onChange={v => onChange("currentAddr1", v)} onBlur={() => onBlur("currentAddr1")} error={errors.currentAddr1} placeholder="House/Flat No., Street Name" autoComplete="address-line1" />
        </Field>
        <Field id="currentAddr2" label="Address Line 2">
          <Input id="currentAddr2" value={data.currentAddr2} onChange={v => onChange("currentAddr2", v)} placeholder="Area, Landmark (optional)" autoComplete="address-line2" />
        </Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Field id="currentPIN" label="PIN Code" error={errors.currentPIN} required hint={data.currentPIN?.length === 6 && !data.currentPO && !pinLoading ? "PIN not in database — fill city/state manually" : ""}>
            <div style={{ position: "relative" }}>
              <Input id="currentPIN" value={data.currentPIN} onChange={v => { const p = v.replace(/\D/g,""); onChange("currentPIN", p); if (p.length === 6) lookupPIN(p); }} onBlur={() => { onBlur("currentPIN"); if (data.currentPIN?.length === 6) lookupPIN(data.currentPIN); }} error={errors.currentPIN} maxLength={6} placeholder="6-digit PIN" autoComplete="postal-code" />
              {pinLoading && <i className="ti ti-loader-2" style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#1F4E79", animation: "spin 1s linear infinite" }} aria-hidden="true" />}
              {!pinLoading && data.currentPIN?.length === 6 && data.currentPO && <i className="ti ti-circle-check-filled" style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#27AE60" }} aria-hidden="true" />}
            </div>
          </Field>
          <Field id="currentCity" label="City" error={errors.currentCity} required>
            <Input id="currentCity" value={data.currentCity} onChange={v => onChange("currentCity", v)} onBlur={() => onBlur("currentCity")} error={errors.currentCity} placeholder="Auto-filled from PIN" autoComplete="address-level2" />
          </Field>
          <Field id="currentState" label="State" error={errors.currentState} required>
            <Select id="currentState" value={data.currentState} onChange={v => onChange("currentState", v)} options={INDIAN_STATES} placeholder="Select state" error={errors.currentState} />
          </Field>
          <Field id="residenceType" label="Residence Type" error={errors.residenceType} required>
            <Select id="residenceType" value={data.residenceType} onChange={v => onChange("residenceType", v)} options={["Owned","Rented","Company Provided","Family Owned"]} placeholder="Select type" error={errors.residenceType} />
          </Field>
        </div>
        {currentPinMismatch && (
          <div style={{ background: "#FFF9E6", border: "1px solid #F39C12", borderRadius: 8, padding: 10, fontSize: 12, color: "#856404", marginBottom: 12 }}>
            <i className="ti ti-alert-triangle" style={{ fontSize: 13 }} aria-hidden="true" /> Warning: Selected state does not match state of PIN ({PIN_DATA[data.currentPIN].state}).
          </div>
        )}
        {data.residenceType === "Rented" && (
          <Field id="monthlyRent" label="Monthly Rent" error={errors.monthlyRent} required>
            <CurrencyInput id="monthlyRent" value={data.monthlyRent} onChange={data.monthlyRent} onBlur={() => onBlur("monthlyRent")} error={errors.monthlyRent} placeholder="5000" />
          </Field>
        )}
        <Field id="yearsAtAddr" label="Years at Current Address" error={errors.yearsAtAddr} required>
          <Input id="yearsAtAddr" type="number" value={data.yearsAtAddr} onChange={v => onChange("yearsAtAddr", v)} onBlur={() => onBlur("yearsAtAddr")} error={errors.yearsAtAddr} placeholder="0" />
        </Field>
        {data.currentPO && <p style={{ fontSize: 12, color: "#27AE60", margin: "-8px 0 12px" }}><i className="ti ti-map-pin" aria-hidden="true" /> Post Office: {data.currentPO}</p>}
      </div>
      <Field id="sameAsPermanent">
        <Checkbox id="sameAsPermanent" checked={data.sameAsPermanent} onChange={v => onChange("sameAsPermanent", v)} label="My permanent address is the same as my current address" />
      </Field>
      {!data.sameAsPermanent && (
        <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16 }}>
          <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 16, color: "#1F4E79" }}>Permanent Address</h3>
          <Field id="permAddr1" label="Address Line 1" error={errors.permAddr1} required>
            <Input id="permAddr1" value={data.permAddr1} onChange={v => onChange("permAddr1", v)} onBlur={() => onBlur("permAddr1")} error={errors.permAddr1} placeholder="House/Flat No., Street Name" />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Field id="permPIN" label="PIN Code" error={errors.permPIN} required>
              <Input id="permPIN" value={data.permPIN} onChange={v => { const p = v.replace(/\D/g,""); onChange("permPIN", p); if (p.length === 6) lookupPermPIN(p); }} onBlur={() => onBlur("permPIN")} maxLength={6} placeholder="6-digit PIN" />
            </Field>
            <Field id="permCity" label="City" error={errors.permCity} required>
              <Input id="permCity" value={data.permCity} onChange={v => onChange("permCity", v)} onBlur={() => onBlur("permCity")} placeholder="City" />
            </Field>
            <Field id="permState" label="State" error={errors.permState} required>
              <Select id="permState" value={data.permState} onChange={v => onChange("permState", v)} options={INDIAN_STATES} placeholder="Select state" error={errors.permState} />
            </Field>
          </div>
          {permPinMismatch && (
            <div style={{ background: "#FFF9E6", border: "1px solid #F39C12", borderRadius: 8, padding: 10, fontSize: 12, color: "#856404", marginTop: 8 }}>
              <i className="ti ti-alert-triangle" style={{ fontSize: 13 }} aria-hidden="true" /> Warning: Selected state does not match state of PIN ({PIN_DATA[data.permPIN].state}).
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Step5({ data, errors, onChange, onBlur }) {
  const et = data.employmentType;
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Employment & Income</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24 }}>Tell us about your employment and income details</p>
      <Field id="employmentType" label="Employment Type" error={errors.employmentType} required>
        <RadioGroup name="employmentType" value={data.employmentType} onChange={v => onChange("employmentType", v)} error={errors.employmentType}
          options={[{ value: "Salaried", label: "Salaried", icon: "briefcase" }, { value: "Self-Employed", label: "Self-Employed", icon: "user-check" }, { value: "Business Owner", label: "Business Owner", icon: "building" }]} />
      </Field>
      {et === "Salaried" && (
        <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16, marginBottom: 12 }}>
          <Field id="companyName" label="Company Name" error={errors.companyName} required>
            <Input id="companyName" value={data.companyName} onChange={v => onChange("companyName", v)} onBlur={() => onBlur("companyName")} error={errors.companyName} placeholder="Your employer's name" />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Field id="designation" label="Designation" error={errors.designation} required>
              <Input id="designation" value={data.designation} onChange={v => onChange("designation", v)} onBlur={() => onBlur("designation")} error={errors.designation} placeholder="Your job title" />
            </Field>
            <Field id="yearsExp" label="Years of Experience" error={errors.yearsExp} required>
              <Input id="yearsExp" type="number" value={data.yearsExp} onChange={v => onChange("yearsExp", v)} onBlur={() => onBlur("yearsExp")} error={errors.yearsExp} placeholder="0" />
            </Field>
          </div>
          <Field id="monthlySalary" label="Monthly Net Salary" error={errors.monthlySalary} required hint="Take-home salary after tax deductions">
            <CurrencyInput id="monthlySalary" value={data.monthlySalary} onChange={v => onChange("monthlySalary", v)} onBlur={() => onBlur("monthlySalary")} error={errors.monthlySalary} placeholder="30000" />
          </Field>
        </div>
      )}
      {(et === "Self-Employed" || et === "Business Owner") && (
        <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16, marginBottom: 12 }}>
          <Field id="businessName" label="Business Name" error={errors.businessName} required>
            <Input id="businessName" value={data.businessName} onChange={v => onChange("businessName", v)} onBlur={() => onBlur("businessName")} error={errors.businessName} placeholder="Your business name" />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Field id="businessType" label="Business Type" error={errors.businessType} required>
              <Select id="businessType" value={data.businessType} onChange={v => onChange("businessType", v)} error={errors.businessType}
                options={["Proprietorship","Partnership","Private Limited","Public Limited","LLP","Freelancer","Professional"]} placeholder="Select type" />
            </Field>
            <Field id="yearsInBusiness" label="Years in Business" error={errors.yearsInBusiness} required hint="Minimum 2 years">
              <Input id="yearsInBusiness" type="number" value={data.yearsInBusiness} onChange={v => onChange("yearsInBusiness", v)} onBlur={() => onBlur("yearsInBusiness")} error={errors.yearsInBusiness} placeholder="2" />
            </Field>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Field id="annualTurnover" label="Annual Turnover" error={errors.annualTurnover} required hint="Min ₹3,0,000">
              <CurrencyInput id="annualTurnover" value={data.annualTurnover} onChange={v => onChange("annualTurnover", v)} onBlur={() => onBlur("annualTurnover")} error={errors.annualTurnover} placeholder="300000" />
            </Field>
            <Field id="monthlyIncome" label="Monthly Income" error={errors.monthlyIncome} required>
              <CurrencyInput id="monthlyIncome" value={data.monthlyIncome} onChange={v => onChange("monthlyIncome", v)} onBlur={() => onBlur("monthlyIncome")} error={errors.monthlyIncome} placeholder="25000" />
            </Field>
          </div>
          {et === "Business Owner" && (
            <Field id="gstNumber" label="GST Number" error={errors.gstNumber} required hint="15-character GST registration number">
              <Input id="gstNumber" value={data.gstNumber} onChange={v => onChange("gstNumber", v.toUpperCase())} onBlur={() => onBlur("gstNumber")} error={errors.gstNumber} placeholder="22AAAAA0000A1Z5" maxLength={15} />
            </Field>
          )}
          <Field id="businessAddr" label="Business Address" error={errors.businessAddr} required>
            <Input id="businessAddr" value={data.businessAddr} onChange={v => onChange("businessAddr", v)} onBlur={() => onBlur("businessAddr")} error={errors.businessAddr} placeholder="Complete business address" />
          </Field>
        </div>
      )}
    </div>
  );
}

function Step6({ data, errors, onChange, onBlur, onVerified }) {
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Co-Applicant Details</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24 }}>A co-applicant is required for this loan type/amount</p>
      <div style={{ background: "#FFF3E0", border: "1px solid #F39C12", borderRadius: 8, padding: 12, marginBottom: 20, fontSize: 12, color: "#856404" }}>
        <i className="ti ti-info-circle" style={{ fontSize: 13 }} aria-hidden="true" /> Co-applicant strengthens your application and increases approval chances.
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <div style={{ gridColumn: "1/-1" }}>
          <Field id="coAppName" label="Co-Applicant Full Name" error={errors.coAppName} required>
            <Input id="coAppName" value={data.coAppName} onChange={v => onChange("coAppName", v)} onBlur={() => onBlur("coAppName")} error={errors.coAppName} placeholder="Full name" />
          </Field>
        </div>
        <Field id="coAppRelation" label="Relationship" error={errors.coAppRelation} required>
          <Select id="coAppRelation" value={data.coAppRelation} onChange={v => onChange("coAppRelation", v)} error={errors.coAppRelation}
            options={data.maritalStatus === "Married" ? ["Spouse","Parent","Sibling","Business Partner"] : ["Parent","Sibling","Business Partner"]}
            placeholder="Select relationship" />
        </Field>
        <Field id="coAppIncome" label="Co-Applicant Income" error={errors.coAppIncome} required>
          <CurrencyInput id="coAppIncome" value={data.coAppIncome} onChange={v => onChange("coAppIncome", v)} onBlur={() => onBlur("coAppIncome")} error={errors.coAppIncome} placeholder="Monthly income" />
        </Field>
      </div>
      <div style={{ marginBottom: 18 }}>
        <VerificationInput id="coAppPAN" value={data.coAppPAN} onChange={v => onChange("coAppPAN", v)} label="Co-Applicant PAN" type="PAN" loanType={data.loanType}
          onVerified={v => { onChange("coAppPANVerified", v); onVerified("coAppPAN", v); }} error={errors.coAppPAN} masked={true} />
      </div>
      <Field id="coAppConsent" error={errors.coAppConsent}>
        <Checkbox id="coAppConsent" checked={data.coAppConsent} onChange={v => onChange("coAppConsent", v)} error={errors.coAppConsent}
          label="The co-applicant has been informed and consents to their information being used in this loan application." />
      </Field>
      <div style={{ marginTop: 16 }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 8, display: "block" }}>Co-Applicant Signature <span style={{ color: "#E74C3C" }}>*</span></label>
        <SignaturePad value={data.coAppSignature} onChange={v => onChange("coAppSignature", v)} />
        {errors.coAppSignature && <p style={{ fontSize: 12, color: "#E74C3C", marginTop: 4 }}>{errors.coAppSignature}</p>}
      </div>
    </div>
  );
}

function Step7({ data, errors, onChange }) {
  const docs = getRequiredDocs(data);
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Documents & E-Signature</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24 }}>Upload required documents. Images are automatically compressed.</p>
      <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16, marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12, color: "#1F4E79" }}>Required Documents ({docs.filter(d => data.uploads?.[d.id]).length}/{docs.length} uploaded)</h3>
        {docs.map(doc => (
          <FileUpload key={doc.id} docId={doc.id} label={doc.label} formats={doc.formats} maxMB={doc.maxMB}
            value={data.uploads?.[doc.id]} onChange={v => onChange("uploads", { ...(data.uploads || {}), [doc.id]: v })} />
        ))}
      </div>
      <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 4, color: "#1F4E79" }}>Electronic Signature</h3>
        <p style={{ fontSize: 12, color: "var(--color-text-tertiary)", marginBottom: 12 }}>Your signature is legally valid under the IT Act, 2000 (Section 3A)</p>
        <SignaturePad value={data.eSignature} onChange={v => onChange("eSignature", v)} />
        {errors.eSignature && <p style={{ fontSize: 12, color: "#E74C3C", marginTop: 4 }}>{errors.eSignature}</p>}
      </div>
    </div>
  );
}

function ReviewSection({ title, step, goToStep, children }) {
  return (
    <div style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 10, marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid var(--color-border-tertiary)" }}>
        <h3 style={{ fontSize: 14, fontWeight: 500, margin: 0, color: "var(--color-text-primary)" }}>{title}</h3>
        <button onClick={() => goToStep(step)} style={{ fontSize: 12, color: "#1F4E79", background: "transparent", border: "none", cursor: "pointer", textDecoration: "underline" }}>Edit</button>
      </div>
      <div style={{ padding: "12px 16px" }}>{children}</div>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0", borderBottom: "1px solid var(--color-border-tertiary)" }}>
      <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
      <span style={{ fontWeight: 500 }}>{value || "—"}</span>
    </div>
  );
}

function Step8({ data, onChange, goToStep }) {
  const principal = parseFloat(data.loanAmount) || 0;
  const tenure = parseFloat(data.loanTenure) || 12;
  const rate = INTEREST_RATES[data.loanType] || 10.5;
  const emi = calcEMI(principal, rate, tenure);
  const totalCost = emi * tenure - principal;
  const processingFee = Math.max(2000, Math.min(25000, principal * 0.01));
  const income = parseFloat(data.monthlySalary || data.monthlyIncome || 0) + parseFloat(data.coAppIncome || 0);
  const emiRatio = income > 0 ? (emi / income) * 100 : 0;
  const allDocs = getRequiredDocs(data);
  const uploadedCount = allDocs.filter(d => data.uploads?.[d.id]).length;
  const allUploaded = uploadedCount === allDocs.length;
  const allConsents = emiRatio > 50 
    ? (data.consent1 && data.consent2 && data.consent3 && data.consent4 && data.consent5)
    : (data.consent1 && data.consent2 && data.consent3 && data.consent4);
  const canSubmit = allUploaded && allConsents && data.eSignature;

  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Review & Submit</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24 }}>Please review all details before submitting your application</p>
      <div style={{ background: "linear-gradient(135deg, #1F4E79, #2980B9)", borderRadius: 12, padding: 20, marginBottom: 20, color: "#fff" }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 500, opacity: 0.85 }}>Pre-Approval Summary</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[["Loan Amount", formatINR(principal)], ["Tenure", `${tenure} months`], ["Interest Rate", `${rate}% p.a.`], ["Est. EMI", formatINR(Math.round(emi))], ["Total Interest", formatINR(Math.round(totalCost))], ["Processing Fee", formatINR(Math.round(processingFee))]].map(([l, v]) => (
            <div key={l} style={{ background: "rgba(255,255,255,0.12)", borderRadius: 8, padding: "10px 14px" }}>
              <p style={{ margin: 0, fontSize: 11, opacity: 0.7 }}>{l}</p>
              <p style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{v}</p>
            </div>
          ))}
        </div>
        {emiRatio > 50 && <div style={{ marginTop: 12, background: "rgba(231,76,60,0.3)", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
          <i className="ti ti-alert-triangle" aria-hidden="true" /> EMI ({emiRatio.toFixed(0)}% of income) exceeds 50% threshold. Additional documentation may be required.
        </div>}
      </div>
      <ReviewSection title="Loan Details" step={0} goToStep={goToStep}>
        <ReviewRow label="Loan Type" value={data.loanType} />
        <ReviewRow label="Amount" value={formatINR(principal)} />
        <ReviewRow label="Tenure" value={`${tenure} months`} />
        <ReviewRow label="Purpose" value={data.loanPurpose} />
      </ReviewSection>
      <ReviewSection title="Personal Information" step={1} goToStep={goToStep}>
        <ReviewRow label="Name" value={data.fullName} />
        <ReviewRow label="Date of Birth" value={data.dob} />
        <ReviewRow label="Email" value={data.email} />
        <ReviewRow label="Mobile" value={data.mobile} />
      </ReviewSection>
      <ReviewSection title="KYC & Identity" step={2} goToStep={goToStep}>
        <ReviewRow label="PAN" value={maskValue(data.pan)} />
        <ReviewRow label="Aadhaar" value={maskValue(data.aadhaar)} />
        <ReviewRow label="PAN Verified" value={data.panVerified ? "✓ Yes" : "No"} />
        <ReviewRow label="Aadhaar Verified" value={data.aadhaarVerified ? "✓ Yes" : "No"} />
      </ReviewSection>
      <ReviewSection title="Employment" step={4} goToStep={goToStep}>
        <ReviewRow label="Type" value={data.employmentType} />
        <ReviewRow label={data.employmentType === "Salaried" ? "Company" : "Business"} value={data.companyName || data.businessName} />
        <ReviewRow label="Monthly Income" value={formatINR(data.monthlySalary || data.monthlyIncome)} />
      </ReviewSection>
      <ReviewSection title="Documents" step={6} goToStep={goToStep}>
        {allDocs.map(d => {
          const files = data.uploads?.[d.id] || [];
          return <ReviewRow key={d.id} label={d.label} value={files.length > 0 ? `✓ Uploaded (${files.length} file${files.length > 1 ? "s" : ""})` : "⚠ Pending"} />;
        })}
      </ReviewSection>
      {data.eSignature && (
        <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16, marginBottom: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>E-Signature</h3>
          <img src={data.eSignature} style={{ border: "1px solid var(--color-border-secondary)", borderRadius: 8, maxWidth: 300, background: "#fff" }} alt="Your signature" />
        </div>
      )}
      <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16, marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>Required Consents</h3>
        {[["consent1", "I confirm all information provided in this application is accurate and complete to the best of my knowledge."],
          ["consent2", "I authorise LendSwift to check my credit score via CIBIL/Equifax/Experian for processing this loan application."],
          ["consent3", "I agree to the Terms and Conditions and Key Fact Statement as provided by LendSwift NBFC."],
          ["consent4", "I consent to receive communications (SMS, email, calls) regarding this loan application and related products."]
        ].map(([key, label]) => (
          <div key={key} style={{ marginBottom: 12 }}>
            <Checkbox id={key} checked={data[key]} onChange={v => onChange(key, v)} label={label} />
          </div>
        ))}
        {emiRatio > 50 && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--color-border-tertiary)" }}>
            <div style={{ marginBottom: 12 }}>
              <Checkbox id="consent5" checked={data.consent5} onChange={v => onChange("consent5", v)} error={!data.consent5 ? "Acknowledgment is mandatory for high EMI ratio" : null}
                label="I explicitly acknowledge and consent that my estimated EMI exceeds 50% of my monthly income. I confirm that I have sufficient alternate income or assets to service this debt without default." />
            </div>
          </div>
        )}
      </div>
      <div style={{ background: "#E8F5E9", border: "1px solid #27AE60", borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 12, color: "#1B5E20" }}>
        <strong>Cooling-off Period:</strong> You have the right to exit this loan within 3 business days of disbursement without penalty, as per RBI guidelines. For grievances, contact: grievance@lendswift.in | RBI Ombudsman: rbisahayak.rbi.org.in
      </div>
      {!canSubmit && <p style={{ fontSize: 12, color: "#E74C3C", marginBottom: 12 }}>
        {!allUploaded && `${allDocs.length - uploadedCount} document(s) still pending. `}
        {(!data.consent1 || !data.consent2 || !data.consent3 || !data.consent4 || (emiRatio > 50 && !data.consent5)) && "Please accept all consent checkboxes. "}
        {!data.eSignature && "E-signature required (Step 7). "}
      </p>}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function LoanApplicationForm() {
  const [formData, setFormData] = useState({
    loanType: "", loanAmount: "", loanTenure: "", loanPurpose: "", referralCode: "",
    fullName: "", dob: "", gender: "", maritalStatus: "", fatherName: "", motherName: "", email: "", mobile: "", altMobile: "",
    pan: "", aadhaar: "", panVerified: false, aadhaarVerified: false, aadhaarConsent: false, voterId: "", passport: "",
    currentAddr1: "", currentAddr2: "", currentPIN: "", currentCity: "", currentState: "", currentPO: "", residenceType: "", monthlyRent: "", yearsAtAddr: "", sameAsPermanent: true,
    permAddr1: "", permPIN: "", permCity: "", permState: "",
    employmentType: "", companyName: "", designation: "", yearsExp: "", monthlySalary: "", businessName: "", businessType: "", yearsInBusiness: "", annualTurnover: "", monthlyIncome: "", gstNumber: "", businessAddr: "",
    coAppName: "", coAppRelation: "", coAppIncome: "", coAppPAN: "", coAppPANVerified: false, coAppConsent: false, coAppSignature: null,
    uploads: {}, eSignature: null,
    consent1: false, consent2: false, consent3: false, consent4: false, consent5: false
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showResume, setShowResume] = useState(false);
  const [savedData, setSavedData] = useState(null);
  const [saveIndicator, setSaveIndicator] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [appRef] = useState(generateUUID().slice(0, 8).toUpperCase());

  // Use encryption-secured persistence and auto-save hooks
  const { draft, resume, startFresh } = useFormPersistence();
  
  useAutoSave(formData, currentStep, () => {
    setSaveIndicator(true);
    setTimeout(() => setSaveIndicator(false), 2000);
  });

  // Check and offer draft restore on mount
  useEffect(() => {
    if (draft) {
      const timer = setTimeout(() => {
        setSavedData(draft);
        setShowResume(true);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [draft]);

  // Clean memory on unmount
  useEffect(() => {
    return () => {
      setFormData({
        loanType: "", loanAmount: "", loanTenure: "", loanPurpose: "", referralCode: "",
        fullName: "", dob: "", gender: "", maritalStatus: "", fatherName: "", motherName: "", email: "", mobile: "", altMobile: "",
        pan: "", aadhaar: "", panVerified: false, aadhaarVerified: false, aadhaarConsent: false, voterId: "", passport: "",
        currentAddr1: "", currentAddr2: "", currentPIN: "", currentCity: "", currentState: "", currentPO: "", residenceType: "", monthlyRent: "", yearsAtAddr: "", sameAsPermanent: true,
        permAddr1: "", permPIN: "", permCity: "", permState: "",
        employmentType: "", companyName: "", designation: "", yearsExp: "", monthlySalary: "", businessName: "", businessType: "", yearsInBusiness: "", annualTurnover: "", monthlyIncome: "", gstNumber: "", businessAddr: "",
        coAppName: "", coAppRelation: "", coAppIncome: "", coAppPAN: "", coAppPANVerified: false, coAppConsent: false, coAppSignature: null,
        uploads: {}, eSignature: null,
        consent1: false, consent2: false, consent3: false, consent4: false, consent5: false
      });
    };
  }, []);

  // Keyboard accessibility transition: focus first element on step change
  const stepContainerRef = useRef(null);
  useEffect(() => {
    if (stepContainerRef.current) {
      const focusable = stepContainerRef.current.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable) {
        focusable.focus();
      }
    }
  }, [currentStep]);

  // Determine active steps
  const showStep6 = needsStep6(formData);
  const allStepLabels = ["Loan Details", "Personal Info", "KYC / Identity", "Address", "Employment", "Co-Applicant", "Documents", "Review"];
  const activeSteps = showStep6 ? allStepLabels : allStepLabels.filter(s => s !== "Co-Applicant");

  const getFieldError = useCallback((field, value, data) => {
    const v = value;
    switch (field) {
      case "loanType": return !v ? "Please select a loan type" : null;
      case "loanAmount": {
        const n = parseFloat(v); const limits = data.loanType ? LOAN_LIMITS[data.loanType] : null;
        if (!v) return "Loan amount is required";
        if (limits && n < limits.min) return `Minimum ${limits.min.toLocaleString("en-IN")}`;
        if (limits && n > limits.max) return `Maximum ${limits.max.toLocaleString("en-IN")}`;
        return null;
      }
      case "loanTenure": {
        if (!v) return "Please select tenure";
        const tenureMonths = parseInt(v, 10);
        if (data.dob) {
          const age = calcAge(data.dob);
          if (age + tenureMonths / 12 > 65) {
            return `Tenure exceeds maximum age limit of 65 (Age: ${age}, Tenure: ${(tenureMonths/12).toFixed(1)} years)`;
          }
        }
        return null;
      }
      case "loanPurpose": return !v ? "Please select purpose" : null;
      case "fullName": return !v ? "Full name is required" : v.length < 2 ? "Name too short" : v.length > 100 ? "Name too long" : /[^a-zA-Z\s.]/.test(v) ? "Only letters, spaces, and periods allowed" : null;
      case "dob": { if (!v) return "Date of birth is required"; const age = calcAge(v); if (age < 21) return "Must be at least 21 years old"; if (age > 65) return "Must be under 65 years"; return null; }
      case "gender": return !v ? "Please select gender" : null;
      case "maritalStatus": return !v ? "Please select marital status" : null;
      case "fatherName": case "motherName": return !v ? "This field is required" : /[^a-zA-Z\s.]/.test(v) ? "Only letters allowed" : null;
      case "email": return !v ? "Email is required" : !/^[^s@]+@[^s@]+.[^s@]+$/.test(v) ? "Enter a valid email" : null;
      case "mobile": return !v ? "Mobile is required" : !/^[6-9]\d{9}$/.test(v) ? "10-digit number starting with 6-9" : null;
      case "altMobile": {
        if (!v) return null;
        if (!/^[6-9]\d{9}$/.test(v)) return "10-digit mobile starting with 6-9";
        if (v === data.mobile) return "Alternate mobile must differ from primary mobile";
        return null;
      }
      case "pan": {
        if (!v) return "PAN is required";
        if (validatePAN(v, data.loanType)) return validatePAN(v, data.loanType);
        if (!data.panVerified) return "Please click 'Verify' and ensure PAN is verified";
        return null;
      }
      case "aadhaar": {
        if (!v) return "Aadhaar is required";
        if (validateAadhaar(v)) return validateAadhaar(v);
        if (!data.aadhaarVerified) return "Please click 'Verify' and ensure Aadhaar is verified";
        return null;
      }
      case "currentAddr1": return !v ? "Address is required" : v.length < 5 ? "Too short" : null;
      case "currentPIN": return !v ? "PIN code is required" : !/^\d{6}$/.test(v) ? "6-digit PIN code required" : null;
      case "currentCity": return !v ? "City is required" : null;
      case "currentState": return !v ? "State is required" : null;
      case "residenceType": return !v ? "Residence type is required" : null;
      case "yearsAtAddr": return v === "" || v === undefined ? "Required" : isNaN(v) ? "Enter a number" : null;
      case "permAddr1": return !data.sameAsPermanent && !v ? "Permanent address is required" : null;
      case "permPIN": return !data.sameAsPermanent && (!v ? "PIN code is required" : !/^\d{6}$/.test(v) ? "6-digit PIN code required" : null);
      case "permCity": return !data.sameAsPermanent && !v ? "City is required" : null;
      case "permState": return !data.sameAsPermanent && !v ? "State is required" : null;
      case "employmentType": return !v ? "Please select employment type" : data.loanType === "Business" && v === "Salaried" ? "Business loans require Self-Employed or Business Owner" : null;
      case "companyName": return data.employmentType === "Salaried" && !v ? "Company name is required" : null;
      case "designation": return data.employmentType === "Salaried" && !v ? "Designation is required" : null;
      case "monthlySalary": { if (data.employmentType !== "Salaried") return null; const n = parseFloat(v); return !v ? "Salary is required" : n < 15000 ? "Minimum ₹15,000 required" : null; }
      case "yearsExp": return data.employmentType === "Salaried" && !v ? "Years of experience required" : null;
      case "businessName": return ["Self-Employed","Business Owner"].includes(data.employmentType) && !v ? "Business name is required" : null;
      case "businessType": return ["Self-Employed","Business Owner"].includes(data.employmentType) && !v ? "Business type is required" : null;
      case "yearsInBusiness": { if (!["Self-Employed","Business Owner"].includes(data.employmentType)) return null; return !v ? "Required" : parseFloat(v) < 2 ? "Minimum 2 years in business" : null; }
      case "annualTurnover": { if (!["Self-Employed","Business Owner"].includes(data.employmentType)) return null; return !v ? "Required" : parseFloat(v) < 300000 ? "Minimum ₹3,00,000 turnover" : null; }
      case "monthlyIncome": return ["Self-Employed","Business Owner"].includes(data.employmentType) && !v ? "Monthly income is required" : null;
      case "gstNumber": { if (data.employmentType !== "Business Owner") return null; return !v ? "GST number is required" : v.length !== 15 ? "GST must be 15 characters" : null; }
      case "businessAddr": return ["Self-Employed","Business Owner"].includes(data.employmentType) && !v ? "Business address is required" : null;
      case "aadhaarConsent": return !v ? "Aadhaar consent is required" : null;
      case "coAppName": return !v ? "Co-applicant name is required" : null;
      case "coAppRelation": return !v ? "Relationship is required" : null;
      case "coAppIncome": return !v ? "Co-applicant income is required" : null;
      case "coAppPAN": {
        if (!v) return "Co-applicant PAN is required";
        if (validatePAN(v, data.loanType)) return validatePAN(v, data.loanType);
        if (!data.coAppPANVerified) return "Please click 'Verify' and ensure PAN is verified";
        return null;
      }
      case "coAppConsent": return !v ? "Co-applicant consent is required" : null;
      case "coAppSignature": return !v ? "Co-applicant signature is required" : null;
      case "eSignature": return !v ? "E-signature is required" : null;
      default: return null;
    }
  }, []);

  const validateField = useCallback((field, value) => {
    const e = getFieldError(field, value, formData);
    setErrors(prev => ({ ...prev, [field]: e }));
  }, [formData, getFieldError]);

  const handleChange = useCallback((field, value) => {
    setFormData(prev => {
      const next = { ...prev, [field]: value };
      
      if (field === "employmentType") {
        if (value === "Salaried") {
          next.businessName = "";
          next.businessType = "";
          next.yearsInBusiness = "";
          next.annualTurnover = "";
          next.monthlyIncome = "";
          next.gstNumber = "";
          next.businessAddr = "";
        } else if (value === "Self-Employed" || value === "Business Owner") {
          next.companyName = "";
          next.designation = "";
          next.yearsExp = "";
          next.monthlySalary = "";
          if (value === "Self-Employed") {
            next.gstNumber = "";
          }
        }
      }
      
      if (field === "loanType") {
        next.coAppName = "";
        next.coAppRelation = "";
        next.coAppIncome = "";
        next.coAppPAN = "";
        next.coAppPANVerified = false;
        next.coAppConsent = false;
        next.coAppSignature = null;
        
        if (value !== "Home" && next.uploads?.property_docs) {
          const newUploads = { ...next.uploads };
          delete newUploads.property_docs;
          next.uploads = newUploads;
        }
        if (value !== "Business" && (next.uploads?.business_reg || next.uploads?.gst_returns)) {
          const newUploads = { ...next.uploads };
          delete newUploads.business_reg;
          delete newUploads.gst_returns;
          next.uploads = newUploads;
        }
        if (value === "Personal") {
          next.gstNumber = "";
        }
      }
      
      if (field === "loanAmount") {
        const tempForm = { ...next, loanAmount: value };
        if (!needsStep6(tempForm)) {
          next.coAppName = "";
          next.coAppRelation = "";
          next.coAppIncome = "";
          next.coAppPAN = "";
          next.coAppPANVerified = false;
          next.coAppConsent = false;
          next.coAppSignature = null;
        }
      }
      
      return next;
    });
    if (touched[field]) validateField(field, value);
  }, [touched, validateField]);

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  };

  const validateStep = (stepIdx) => {
    const stepFields = [
      ["loanType","loanAmount","loanTenure","loanPurpose"],
      ["fullName","dob","gender","maritalStatus","fatherName","motherName","email","mobile","altMobile"],
      ["pan","aadhaar","aadhaarConsent"],
      ["currentAddr1","currentPIN","currentCity","currentState","residenceType","yearsAtAddr"],
      ["employmentType","companyName","designation","monthlySalary","yearsExp","businessName","businessType","yearsInBusiness","annualTurnover","monthlyIncome","gstNumber","businessAddr"],
      ["coAppName","coAppRelation","coAppIncome","coAppPAN","coAppConsent","coAppSignature"],
      ["eSignature"],
      []
    ];
    const realStep = showStep6 ? stepIdx : stepIdx >= 5 ? stepIdx + 1 : stepIdx;
    const fields = [...(stepFields[realStep] || [])];
    if (realStep === 3 && !formData.sameAsPermanent) {
      fields.push("permAddr1", "permPIN", "permCity", "permState");
    }
    const newErrors = {};
    fields.forEach(f => { const e = getFieldError(f, formData[f], formData); if (e) newErrors[f] = e; });
    setErrors(prev => ({ ...prev, ...newErrors }));
    setTouched(prev => { const t = { ...prev }; fields.forEach(f => t[f] = true); return t; });
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < activeSteps.length - 1) { setCurrentStep(s => s + 1); window.scrollTo(0, 0); }
    }
  };
  const prevStep = () => { if (currentStep > 0) { setCurrentStep(s => s - 1); window.scrollTo(0, 0); } };

  const handleSubmit = () => {
    if (draft) {
      localStorage.removeItem(draft.key);
    }
    setSubmitted(true);
  };

  const handleResume = async () => {
    const state = await resume();
    if (state) {
      setFormData(state.formData);
      setCurrentStep(state.currentStep || 0);
    }
    setShowResume(false);
  };

  const handleStartFresh = () => {
    startFresh();
    setShowResume(false);
  };

  const renderStep = () => {
    const realIdx = showStep6 ? currentStep : currentStep >= 5 ? currentStep + 1 : currentStep;
    const props = { data: formData, errors, onChange: handleChange, onBlur: handleBlur };
    switch (realIdx) {
      case 0: return <Step1 {...props} />;
      case 1: return <Step2 {...props} />;
      case 2: return <Step3 {...props} onVerified={(field, verified) => { if (verified) { setErrors(prev => ({ ...prev, [field]: null })); } }} />;
      case 3: return <Step4 {...props} />;
      case 4: return <Step5 {...props} />;
      case 5: return <Step6 {...props} onVerified={(field, verified) => { if (verified) { setErrors(prev => ({ ...prev, [field]: null })); } }} />;
      case 6: return <Step7 {...props} />;
      case 7: return <Step8 data={formData} onChange={handleChange} goToStep={s => { setCurrentStep(showStep6 ? s : s > 4 ? s - 1 : s); }} />;
      default: return null;
    }
  };

  const isLastStep = currentStep === activeSteps.length - 1;
  const principal = parseFloat(formData.loanAmount) || 0;
  const income = parseFloat(formData.monthlySalary || formData.monthlyIncome || 0) + parseFloat(formData.coAppIncome || 0);
  const emi = principal > 0 ? Math.round(calcEMI(principal, INTEREST_RATES[formData.loanType] || 10.5, parseFloat(formData.loanTenure) || 12)) : 0;
  const emiRatio = income > 0 ? (emi / income) * 100 : 0;
  const allDocs = getRequiredDocs(formData);
  const allUploaded = allDocs.length > 0 && allDocs.every(d => formData.uploads?.[d.id] && formData.uploads[d.id].length > 0);
  
  const allConsents = emiRatio > 50 
    ? (formData.consent1 && formData.consent2 && formData.consent3 && formData.consent4 && formData.consent5)
    : (formData.consent1 && formData.consent2 && formData.consent3 && formData.consent4);
  const canSubmit = allUploaded && allConsents && formData.eSignature;

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-background-tertiary)", fontFamily: "'Georgia', serif" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        select, input, textarea { font-family: inherit; }
      `}</style>
      
      {/* Header */}
      <div style={{ background: "#1F4E79", color: "#fff", padding: "16px 24px", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="LendSwift logo">
              <rect width="40" height="40" rx="10" fill="rgba(255,255,255,0.18)"/>
              <path d="M8 28L20 12L32 28" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 28L20 20L26 28" stroke="#27AE60" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="20" cy="12" r="2.5" fill="white"/>
              <line x1="10" y1="32" x2="30" y2="32" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <div>
              <p style={{ margin: 0, fontSize: 17, fontWeight: 700, fontFamily: "'Trebuchet MS', sans-serif", letterSpacing: 0.5 }}>LendSwift</p>
              <p style={{ margin: 0, fontSize: 10, opacity: 0.75, fontFamily: "sans-serif", letterSpacing: 0.3 }}>NBFC · RBI Registered</p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {saveIndicator && <span style={{ fontSize: 11, opacity: 0.8, display: "flex", alignItems: "center", gap: 4 }}>
              <i className="ti ti-device-floppy" style={{ fontSize: 12 }} aria-hidden="true" /> Saved
            </span>}
            {formData.loanType && emi > 0 && <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontSize: 11, opacity: 0.7, fontFamily: "sans-serif" }}>Est. EMI</p>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, fontFamily: "sans-serif" }}>{formatINR(emi)}/mo</p>
            </div>}
            <i className="ti ti-lock" style={{ fontSize: 16, opacity: 0.7 }} title="SSL Secured" aria-label="SSL Secured" />
          </div>
        </div>
      </div>

      {/* Resume Modal */}
      {showResume && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "var(--color-background-primary)", borderRadius: 16, padding: 28, maxWidth: 380, width: "90%", animation: "fadeIn 0.2s ease" }}>
            <div style={{ width: 48, height: 48, background: "#E8F0F8", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <i className="ti ti-device-floppy" style={{ fontSize: 24, color: "#1F4E79" }} aria-hidden="true" />
            </div>
            <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 500 }}>Resume application?</h3>
            <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 20 }}>
              You have a saved draft for a {savedData?.loanType || ""} loan application from {savedData?.timestamp ? new Date(savedData.timestamp).toLocaleDateString("en-IN") : "earlier"}. Would you like to continue?
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={handleResume} style={{ flex: 1, padding: "10px 16px", background: "#1F4E79", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 500 }}>
                Resume
              </button>
              <button onClick={handleStartFresh} style={{ flex: 1, padding: "10px 16px", background: "transparent", border: "1px solid var(--color-border-secondary)", borderRadius: 8, cursor: "pointer", fontSize: 14, color: "var(--color-text-secondary)" }}>
                Start fresh
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {submitted && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "var(--color-background-primary)", borderRadius: 16, padding: 32, maxWidth: 420, width: "90%", textAlign: "center", animation: "fadeIn 0.3s ease" }}>
            <div style={{ width: 64, height: 64, background: "#E8F5E9", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <i className="ti ti-circle-check-filled" style={{ fontSize: 36, color: "#27AE60" }} aria-hidden="true" />
            </div>
            <h2 style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 500, color: "#27AE60" }}>Application Submitted!</h2>
            <p style={{ fontSize: 14, color: "var(--color-text-secondary)", marginBottom: 20 }}>Your loan application has been received. Our team will review and contact you within 24–48 hours.</p>
            <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16, marginBottom: 20 }}>
              <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-tertiary)" }}>Application Reference</p>
              <p style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "#1F4E79", letterSpacing: 2, fontFamily: "monospace" }}>LS{appRef}</p>
            </div>
            <p style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>Save this reference for tracking your application status.</p>
          </div>
        </div>
      )}

      {/* Main Form */}
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "24px 16px" }}>
        <ProgressBar steps={activeSteps} currentStep={currentStep} />
        <div style={{ background: "var(--color-background-primary)", borderRadius: 16, border: "1px solid var(--color-border-tertiary)", overflow: "hidden", animation: "fadeIn 0.2s ease" }}>
          <div ref={stepContainerRef} style={{ padding: "28px 28px 0" }}>
            {renderStep()}
          </div>
          <div style={{ padding: "20px 28px 28px", borderTop: "1px solid var(--color-border-tertiary)", marginTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <button onClick={prevStep} disabled={currentStep === 0}
              style={{ padding: "10px 20px", borderRadius: 8, border: "1px solid var(--color-border-secondary)", background: "transparent", cursor: currentStep === 0 ? "not-allowed" : "pointer", color: currentStep === 0 ? "var(--color-text-tertiary)" : "var(--color-text-primary)", fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
              <i className="ti ti-arrow-left" style={{ fontSize: 15 }} aria-hidden="true" /> Previous
            </button>
            <div style={{ flex: 1 }} />
            {isLastStep ? (
              <button onClick={handleSubmit} disabled={!canSubmit}
                style={{ padding: "10px 28px", borderRadius: 8, border: "none", background: canSubmit ? "#27AE60" : "var(--color-background-secondary)", cursor: canSubmit ? "pointer" : "not-allowed", color: canSubmit ? "#fff" : "var(--color-text-tertiary)", fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                <i className="ti ti-send" style={{ fontSize: 15 }} aria-hidden="true" /> Submit Application
              </button>
            ) : (
              <button onClick={nextStep}
                style={{ padding: "10px 28px", borderRadius: 8, border: "none", background: "#1F4E79", cursor: "pointer", color: "#fff", fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                Next <i className="ti ti-arrow-right" style={{ fontSize: 15 }} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <p style={{ textAlign: "center", fontSize: 11, color: "var(--color-text-tertiary)", marginTop: 16 }}>
          <i className="ti ti-lock" style={{ fontSize: 11 }} aria-hidden="true" /> 256-bit encrypted · RBI compliant · Your data is safe with us
        </p>
      </div>
    </div>
  );
}

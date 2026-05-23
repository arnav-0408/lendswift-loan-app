async function getEncryptionKey(passphrase) {
  const enc = new TextEncoder();
  const rawKey = enc.encode(passphrase);
  const hash = await window.crypto.subtle.digest("SHA-256", rawKey);
  return window.crypto.subtle.importKey(
    "raw",
    hash,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

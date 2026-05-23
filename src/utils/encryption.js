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

export async function encryptData(text, passphrase = "lendswift-secret-passphrase") {
  try {
    const enc = new TextEncoder();
    const key = await getEncryptionKey(passphrase);
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      enc.encode(text)
    );

    // Combine IV and Ciphertext
    const combined = new Uint8Array(iv.length + ciphertext.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(ciphertext), iv.length);

    // Convert to base64
    return btoa(String.fromCharCode(...combined));
  } catch (e) {
    console.error("Encryption failed", e);
    throw e;
  }
}

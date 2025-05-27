
export const sha256 = async (message: string): Promise<Uint8Array> => {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  return new Uint8Array(hashBuffer);
};

export const bytesToHex = (bytes: Uint8Array): string => {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
};

export const hexToBytes = (hex: string): Uint8Array => {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
};

// Type for generated keys
export interface KeyPair {
  privateKey: string;
  publicKey: string;
}

// Generate private and public keys deterministically from seed
export const generatePrivateAndPublicKeys = async (seed: string): Promise<KeyPair> => {
  if (!seed.trim()) {
    throw new Error("Seed cannot be empty");
  }

  const hash = await sha256(seed);
  const privateKeyHex = bytesToHex(hash);

  // Simulate deterministic public key generation (not real ECIES!)
  const publicKeyHash = await sha256(seed + "_public_key_derivation");
  const publicKeyHex = bytesToHex(publicKeyHash);

  return {
    privateKey: privateKeyHex,
    publicKey: publicKeyHex,
  };
};

// Encrypt message using public key
export const encryptMessage = async (
  publicKey: string,
  message: string
): Promise<string> => {
  if (!publicKey.trim()) {
    throw new Error("Public key cannot be empty");
  }
  if (!message.trim()) {
    throw new Error("Message cannot be empty");
  }

  // Derive encryption key from public key + message
  const keyDerivationInput = publicKey + message + "encryption";
  const derivedKeyHash = await sha256(keyDerivationInput);
  const encryptionKey = derivedKeyHash.slice(0, 16); // Use first 16 bytes

  // XOR cipher (demo purpose only!)
  const messageBytes = new TextEncoder().encode(message);
  const encrypted = new Uint8Array(messageBytes.length);

  for (let i = 0; i < messageBytes.length; i++) {
    encrypted[i] = messageBytes[i] ^ encryptionKey[i % encryptionKey.length];
  }

  return bytesToHex(encrypted);
};

// Decrypt message using private key
export const decryptMessage = async (
  privateKey: string,
  encryptedHex: string,
  originalMessage: string
): Promise<string> => {
  if (!privateKey.trim()) {
    throw new Error("Private key cannot be empty");
  }
  if (!encryptedHex.trim()) {
    throw new Error("Encrypted data cannot be empty");
  }

  // Derive decryption key using private key + original message (same as encryption)
  const keyDerivationInput = privateKey + originalMessage + "encryption";
  const derivedKeyHash = await sha256(keyDerivationInput);
  const decryptionKey = derivedKeyHash.slice(0, 16);

  const encryptedBytes = hexToBytes(encryptedHex);
  const decrypted = new Uint8Array(encryptedBytes.length);

  for (let i = 0; i < encryptedBytes.length; i++) {
    decrypted[i] = encryptedBytes[i] ^ decryptionKey[i % decryptionKey.length];
  }

  return new TextDecoder().decode(decrypted);
};

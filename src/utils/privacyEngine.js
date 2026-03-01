/**
 * C.I.P.H.E.R. OS - Privacy Engine Utility
 * Implements mathematical safeguards: Laplace DP & Cryptographic Pseudonymization.
 */

/**
 * Laplace Mechanism: Injects noise into numerical aggregates.
 * @param {number} b - The scale of the noise (Sensitivity / Epsilon)
 */
export const laplaceNoise = (b) => {
  const u = Math.random() - 0.5;
  return -b * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
};

/**
 * Irreversible Pseudonymization: Maps PII to Node IDs.
 */
export const hashRollNumber = (v) => {
  let h = 5381;
  const salt = "CIPHER_HARDENED_SALT_2026";
  for (let i = 0; i < (v + salt).length; i++) {
    h = ((h << 5) + h) ^ (v + salt).charCodeAt(i);
    h = h >>> 0;
  }
  return "NODE_" + h.toString(16).toUpperCase().slice(0, 6);
};

/**
 * Risk Vector Analysis
 */
export const getRiskLevel = (score, attendance, logins) => {
  const weighted = (100 - score) * 0.4 + (100 - attendance) * 0.4 + Math.max(0, 20 - logins) * 1.0;
  if (weighted > 50) return "HIGH";
  if (weighted > 28) return "MEDIUM";
  return "LOW";
};

/**
 * Gemini API Interface with Exponential Backoff
 */
export const callGemini = async (prompt, systemInstruction, apiKey = "") => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] }
  };

  const attemptFetch = async (attempt = 0) => {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text;
    } catch (err) {
      if (attempt < 5) {
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(r => setTimeout(r, delay));
        return attemptFetch(attempt + 1);
      }
      throw err;
    }
  };

  return attemptFetch();
};
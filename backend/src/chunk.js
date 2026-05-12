export function cleanText(input) {
  return input
    .replace(/\r/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function detectSection(text) {
  const normalized = text.toLowerCase();
  if (normalized.includes("risk factors")) return "Risk Factors";
  if (normalized.includes("competition")) return "Competition";
  if (normalized.includes("net sales")) return "Revenue";
  if (normalized.includes("management's discussion and analysis")) return "MD&A";
  return "General";
}

export function chunkText(text, chunkSizeWords = 800, overlapWords = 150) {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const chunks = [];
  const step = Math.max(1, chunkSizeWords - overlapWords);

  for (let i = 0; i < words.length; i += step) {
    const slice = words.slice(i, i + chunkSizeWords);
    if (!slice.length) continue;
    chunks.push(slice.join(" "));
    if (i + chunkSizeWords >= words.length) break;
  }

  return chunks;
}

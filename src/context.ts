export function contextAtom(value: string, maxChars = 240): string {
  const singleLine = value
    .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, maxChars);
  return JSON.stringify(singleLine)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e");
}

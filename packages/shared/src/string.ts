/** Count Unicode code points (so a multi-code-point emoji counts as ~1, not its byte length). */
export function codePointLength(s: string): number {
  return [...s].length;
}

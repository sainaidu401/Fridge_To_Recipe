/**
 * Formats a floating point quantity into a clean, human-readable string.
 * Converts numbers like 0.5 to '1/2', 0.33 to '1/3', 0.25 to '1/4', etc.,
 * or rounds long floating point numbers to max 2 decimal places.
 */
export function formatQuantity(amount: number): string {
  if (isNaN(amount) || amount <= 0) return "0";

  const whole = Math.floor(amount);
  const fraction = amount - whole;

  // Small tolerance for floating point inaccuracies
  const tolerance = 0.03;

  let fractionStr = "";

  if (Math.abs(fraction - 0.25) < tolerance) fractionStr = "1/4";
  else if (Math.abs(fraction - 0.333) < tolerance) fractionStr = "1/3";
  else if (Math.abs(fraction - 0.5) < tolerance) fractionStr = "1/2";
  else if (Math.abs(fraction - 0.666) < tolerance) fractionStr = "2/3";
  else if (Math.abs(fraction - 0.75) < tolerance) fractionStr = "3/4";
  else if (fraction > 0.95) return String(whole + 1);
  else if (fraction < 0.05) fractionStr = "";
  else {
    // Round to 2 decimal places if no clean fraction matches
    const rounded = Math.round(amount * 100) / 100;
    return String(rounded);
  }

  if (whole === 0) return fractionStr || String(Math.round(amount * 100) / 100);
  if (!fractionStr) return String(whole);

  return `${whole} ${fractionStr}`;
}

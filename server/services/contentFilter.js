// Blocks exchange of phone numbers and physical addresses inside chat
// messages. Returns { blocked: boolean, reason?: string }.

// Sri Lankan + generic phone patterns:
//  - 0771234567 / 071 234 5678 / +94 77 123 4567 / 0112-345-678
const PHONE_RE =
  /(\+?94[\s-]?)?0?\s?\d{2,3}[\s-]?\d{3,4}[\s-]?\d{3,4}/;

// A long run of digits (>= 9) even if obfuscated with spaces/dashes/dots.
function digitRun(text) {
  const digits = text.replace(/[^\d]/g, "");
  return digits.length >= 9;
}

// Common address tokens (English + Sinhala romanised).
const ADDRESS_RE =
  /\b(no\.?\s*\d|\d+\s*\/\s*\d|road|rd\b|lane|street|st\b|mawatha|mw\b|avenue|ave\b|junction|watta|gama|nivasa|address|piyasa)\b/i;

function containsContactInfo(text) {
  if (!text) return { blocked: false };
  const t = String(text);

  if (PHONE_RE.test(t) && digitRun(t)) {
    return {
      blocked: true,
      reason:
        "Sharing phone numbers is not allowed. Please keep all communication inside BoardingLK.",
    };
  }
  if (digitRun(t)) {
    return {
      blocked: true,
      reason:
        "This looks like a contact number. Sharing phone numbers is not allowed.",
    };
  }
  if (ADDRESS_RE.test(t)) {
    return {
      blocked: true,
      reason:
        "Sharing physical addresses is not allowed before an agreement is made.",
    };
  }
  return { blocked: false };
}

module.exports = { containsContactInfo };

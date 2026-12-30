export function normalizeIndianMobile(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits;
}

export function formatFullIndianMobile(mobile: string): string {
  const digits = normalizeIndianMobile(mobile);
  if (!digits) return "—";
  return `+91 ${digits}`;
}

export function maskMobileNumber(mobile: string): string {
  const digits = normalizeIndianMobile(mobile);
  if (digits.length < 4) return "+91 **********";
  const last4 = digits.slice(-4);
  return `+91 ******${last4}`;
}

export function maskCustomerName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "Customer";
  return trimmed
    .split(/\s+/)
    .map((part) => {
      if (part.length <= 1) return part;
      return `${part[0]}${"*".repeat(Math.min(part.length - 1, 5))}`;
    })
    .join(" ");
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

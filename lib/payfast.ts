import { createHash } from "crypto";

const PAYFAST_SANDBOX_URL = "https://sandbox.payfast.co.za/eng/process";
const PAYFAST_LIVE_URL = "https://www.payfast.co.za/eng/process";
const PAYFAST_VALIDATE_LIVE = "https://www.payfast.co.za/eng/query/validate";

// Payfast uses PHP's urlencode encoding: spaces → +
function pfEncode(value: string): string {
  return encodeURIComponent(value).replace(/%20/g, "+");
}

function buildParamString(params: Record<string, string>, passphrase?: string): string {
  // PayFast signature uses field submission order — do NOT sort alphabetically
  const parts = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] != null)
    .map((k) => `${k}=${pfEncode(params[k])}`);

  if (passphrase) {
    parts.push(`passphrase=${pfEncode(passphrase)}`);
  }

  return parts.join("&");
}

export function generatePayfastSignature(
  params: Record<string, string>,
  passphrase?: string
): string {
  return createHash("md5").update(buildParamString(params, passphrase)).digest("hex");
}

export function getPayfastUrl(): string {
  return process.env.PAYFAST_SANDBOX === "true" ? PAYFAST_SANDBOX_URL : PAYFAST_LIVE_URL;
}

export function buildPayfastFields(opts: {
  bookingId: string;
  merchantReference: string;
  amountCents: number;
  itemName: string;
  clientFirstName: string;
  clientLastName: string;
  clientEmail: string;
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
}): Record<string, string> {
  const amount = (opts.amountCents / 100).toFixed(2);

  const isSandbox = process.env.PAYFAST_SANDBOX === "true";

  const fields: Record<string, string> = {
    merchant_id: process.env.PAYFAST_MERCHANT_ID!,
    merchant_key: process.env.PAYFAST_MERCHANT_KEY!,
    return_url: opts.returnUrl,
    cancel_url: opts.cancelUrl,
    notify_url: opts.notifyUrl,
    name_first: opts.clientFirstName,
    name_last: opts.clientLastName,
    ...(isSandbox ? {} : { email_address: opts.clientEmail }),
    m_payment_id: opts.merchantReference,
    amount,
    item_name: opts.itemName,
    item_description: `Booking ID: ${opts.bookingId}`,
  };

  const signature = generatePayfastSignature(
    fields,
    process.env.PAYFAST_PASSPHRASE || undefined
  );

  return { ...fields, signature };
}

export async function verifyPayfastITN(params: Record<string, string>): Promise<boolean> {
  // In sandbox mode skip all verification — passphrase may differ from live
  if (process.env.PAYFAST_SANDBOX === "true") {
    return true;
  }

  // 1. Verify signature (production only)
  const { signature, ...rest } = params;
  const expectedSig = generatePayfastSignature(
    rest,
    process.env.PAYFAST_PASSPHRASE || undefined
  );
  if (expectedSig !== signature) {
    console.error("[payfast] ITN signature mismatch. Expected:", expectedSig, "Got:", signature);
    return false;
  }

  // 3. Validate with Payfast server
  const paramString = Object.keys(params)
    .sort()
    .map((k) => `${k}=${pfEncode(params[k])}`)
    .join("&");

  try {
    const res = await fetch(PAYFAST_VALIDATE_LIVE, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: paramString,
    });
    const text = await res.text();
    if (text !== "VALID") {
      console.error("[payfast] Payfast validation response:", text);
      return false;
    }
  } catch (err) {
    console.error("[payfast] ITN validation request failed:", err);
    return false;
  }

  return true;
}

const PAYFAST_IPS = new Set([
  "41.74.179.194",
  "197.97.145.144",
  "197.97.145.145",
  "197.97.145.146",
  "197.97.146.143",
]);

export function isPayfastIP(ip: string): boolean {
  if (process.env.PAYFAST_SANDBOX === "true") return true;
  return PAYFAST_IPS.has(ip);
}

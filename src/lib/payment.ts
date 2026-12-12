import type { BankConfig } from "@/lib/utils";

const BANK_NAMES: Record<string, string> = {
  "970422": "MB Bank",
  "970436": "Vietcombank",
  "970415": "VietinBank",
  "970418": "BIDV",
  "970405": "Agribank",
  "970407": "Techcombank",
  "970432": "VPBank",
  "970416": "ACB",
  "970423": "TPBank",
  "970403": "Sacombank",
  "970437": "HDBank",
  "970441": "VIB",
  "970443": "SHB",
  "970448": "OCB",
  "970426": "MSB",
  "970440": "SeABank",
  "970431": "Eximbank",
  "970449": "LPBank",
  "970429": "SCB",
};

function clean(value: string | undefined) {
  return (value ?? "").replace(/^"|"$/g, "").trim();
}

export function getBankConfig(): BankConfig {
  const bankId = clean(process.env.BANK_ID) || clean(process.env.NEXT_PUBLIC_BANK_ID);
  const accountNo = clean(process.env.BANK_ACCOUNT_NO) || clean(process.env.NEXT_PUBLIC_BANK_ACCOUNT_NO);
  const accountName = clean(process.env.BANK_ACCOUNT_NAME) || clean(process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME);
  const placeholder = accountNo === "0123456789999" || /POSTCRAFT/i.test(accountName) || /so_tai_khoan/i.test(accountNo);
  const configured =
    !placeholder && /^\d{6}$/.test(bankId) && /^\d{6,19}$/.test(accountNo) && accountName.length > 1;

  return {
    bankId,
    bankName: BANK_NAMES[bankId] ?? "",
    accountNo,
    accountName: accountName.toUpperCase(),
    configured,
  };
}

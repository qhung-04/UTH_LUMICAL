"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, QrCode } from "lucide-react";
import { formatPrice, vietQrUrl, type BankConfig } from "@/lib/utils";

export function PayNowButton({
  orderId,
  code,
  total,
  bank,
}: {
  orderId: string;
  code: string;
  total: number;
  bank: BankConfig;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function confirm() {
    setLoading(true);
    await fetch("/api/orders/" + orderId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markPaid: true }),
    });
    router.refresh();
    setLoading(false);
    setOpen(false);
  }

  return (
    <div className="mt-6 border-t border-line pt-6">
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="btn btn-brand w-full">
          <QrCode size={15} />
          Thanh toán ngay
        </button>
      ) : (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            {bank.configured ? (
              <img src={vietQrUrl(total, code, bank)} alt={ "Mã VietQR đơn " + code} className="mx-auto w-52" />
            ) : (
              <p className="text-sm text-brand">Tài khoản nhận tiền chưa được cấu hình, vui lòng liên hệ hotline.</p>
            )}
            {bank.configured && (
              <p className="mt-3 spec text-muted">
                {bank.bankName ? bank.bankName + " · " : ""}
                {bank.accountNo} · {bank.accountName}
              </p>
            )}
            <p className="mt-4 font-bold text-2xl">{formatPrice(total)}</p>
            <p className="mt-1 spec text-muted">Nội dung chuyển khoản: {code}</p>

            <button type="button" onClick={confirm} disabled={loading} className="btn btn-brand mt-5 w-full">
              {loading ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
              Tôi đã chuyển khoản
            </button>
            <button type="button" onClick={() => setOpen(false)} className="mt-3 spec text-muted hover:text-ink">
              Đóng mã QR
            </button>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

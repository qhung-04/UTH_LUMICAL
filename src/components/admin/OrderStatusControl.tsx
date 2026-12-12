"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { ORDER_STATUS, PAYMENT_STATUS } from "@/lib/constants";
import { cx } from "@/lib/utils";

export function OrderStatusControl({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [next, setNext] = useState(status);
  const [payment, setPayment] = useState(paymentStatus);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setSaved(false);

    await fetch("/api/orders/" + orderId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next, paymentStatus: payment, note }),
    });

    setNote("");
    setLoading(false);
    setSaved(true);
    router.refresh();
    setTimeout(() => setSaved(false), 2400);
  }

  return (
    <form onSubmit={submit} className="border border-line bg-white p-6 rounded-md">
      <p className="spec text-muted">Cập nhật trạng thái</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {ORDER_STATUS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setNext(item.value)}
            className={cx("chip", next === item.value && "chip-active")}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <label className="field-label" htmlFor="payment">
          Tình trạng thanh toán
        </label>
        <select
          id="payment"
          className="field"
          value={payment}
          onChange={(event) => setPayment(event.target.value)}
          disabled={paymentStatus === "REFUNDED"}
        >
          {PAYMENT_STATUS.filter((item) =>
            paymentStatus === "PAID" ? item.value !== "UNPAID" : true,
          ).map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        {paymentStatus === "PAID" && (
          <p className="mt-2 text-[12.5px] text-muted">
            Khách đã chuyển khoản nên không thể đưa về “chưa thanh toán”. Nếu phải trả lại tiền, chọn “đã hoàn tiền” và
            ghi chú lý do bên dưới để khách nhận được thông báo.
          </p>
        )}
        {paymentStatus === "REFUNDED" && (
          <p className="mt-2 text-[12.5px] text-muted">
            Đơn này đã hoàn tiền nên tình trạng thanh toán được khóa lại.
          </p>
        )}
      </div>

      <div className="mt-5">
        <label className="field-label" htmlFor="note">
          Ghi chú cho khách
        </label>
        <textarea
          id="note"
          className="field"
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Đã in xong 12 thẻ, đang chờ ghép đế gỗ."
        />
      </div>

      <button type="submit" className="btn btn-dark mt-6 w-full" disabled={loading}>
        {loading ? <Loader2 size={15} className="animate-spin" /> : saved ? <Check size={15} /> : null}
        {saved ? "Đã lưu" : "Lưu thay đổi"}
      </button>
    </form>
  );
}

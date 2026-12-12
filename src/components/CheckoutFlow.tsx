"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Copy, Gift, Loader2, QrCode, ScanLine, ShieldCheck } from "lucide-react";
import { Calendar3DPreview, type PreviewMonth } from "@/components/Calendar3DPreview";
import { AddressPicker, EMPTY_ADDRESS, formatAddress, isAddressComplete, type AddressValue } from "@/components/AddressPicker";
import { PRODUCT_LINE_NOTES, SHIPPING_FEE, WOOD_BASES } from "@/lib/constants";
import { cx, formatPrice, isVietnamPhone, vietQrUrl, woodExtra, woodHex, type BankConfig } from "@/lib/utils";

type CheckoutProject = {
  id: string;
  title: string;
  year: number;
  templateName: string;
  accentColor: string;
  paperColor: string;
  basePrice: number;
  woodBase: string;
  showLunar: boolean;
  fontFamily: string;
  numeralStyle: string;
  accentColor2: string | null;
  shareToken: string;
  productLine: string;
};

type CreatedOrder = { id: string; code: string; total: number };

export function CheckoutFlow({
  project,
  months,
  highlightMap,
  buyer,
  bank,
}: {
  bank: BankConfig;
  project: CheckoutProject;
  months: PreviewMonth[];
  highlightMap: Record<number, number[]>;
  buyer: { name: string; phone: string | null };
}) {
  const router = useRouter();
  const usesWoodBase = project.productLine === "CARD_WOOD";
  const productLineNote = PRODUCT_LINE_NOTES[project.productLine] ?? PRODUCT_LINE_NOTES.CARD_WOOD;
  const [wood, setWood] = useState(usesWoodBase ? project.woodBase : "NONE");
  const [qtyText, setQtyText] = useState("1");
  const quantity = Math.max(1, Math.floor(Number(qtyText)) || 1);
  const [form, setForm] = useState({
    receiverName: buyer.name,
    receiverPhone: buyer.phone ?? "",
    note: "",
  });
  const [address, setAddress] = useState<AddressValue>(EMPTY_ADDRESS);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const [giftCopied, setGiftCopied] = useState(false);

  const pricing = useMemo(() => {
    const unitPrice = project.basePrice + woodExtra(wood);
    const subtotal = unitPrice * quantity;
    const discountRate = quantity >= 50 ? 0.12 : quantity >= 20 ? 0.08 : 0;
    const discount = Math.round(subtotal * discountRate);
    return { unitPrice, subtotal, discount, discountRate, total: subtotal + SHIPPING_FEE - discount };
  }, [project.basePrice, wood, quantity]);

  const filledMonths = months.filter((month) => (month.kind ?? "month") === "month" && month.imageUrl).length;

  async function placeOrder(event: React.FormEvent) {
    event.preventDefault();

    if (!isVietnamPhone(form.receiverPhone)) {
      setError("Số điện thoại phải đủ 10 số và đúng đầu số nhà mạng Việt Nam (03x, 05x, 07x, 08x, 09x).");
      return;
    }
    if (!isAddressComplete(address)) {
      setError("Vui lòng chọn tỉnh/thành, phường/xã từ danh sách và nhập số nhà, tên đường.");
      return;
    }

    setLoading(true);
    setError(null);

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: project.id, quantity, woodBase: wood, ...form, address: formatAddress(address) }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message || "Không tạo được đơn hàng");
      setLoading(false);
      return;
    }

    setOrder(result.data);
    setLoading(false);
  }

  async function confirmPaid() {
    if (!order) return;
    setConfirming(true);
    await fetch("/api/orders/" + order.id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markPaid: true }),
    });
    router.push("/tai-khoan/don-hang/" + order.code);
  }

  const giftLink = (typeof window === "undefined" ? "" : window.location.origin) + "/scan/" + project.shareToken;
  const qrDescription = order ? order.code : "LUMICAL";
  const qrLink = vietQrUrl(order?.total ?? pricing.total, qrDescription, bank);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-14">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <p className="spec text-muted">Duyệt bản in · bìa trước, 12 tháng, bìa sau · {filledMonths}/12 tháng đã có ảnh</p>
        <div className="mt-4">
          <Calendar3DPreview
            months={months}
            year={project.year}
            accentColor={project.accentColor}
            paperColor={project.paperColor}
            templateName={project.templateName}
            woodHex={woodHex(wood)}
            highlightMap={highlightMap}
            showLunar={project.showLunar}
            fontFamily={project.fontFamily}
            numeralStyle={project.numeralStyle}
            accentColor2={project.accentColor2}
            productLine={project.productLine}
            scanToken={project.shareToken}
            hideBase={usesWoodBase && wood === "NONE"}
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link href={"/scan/" + project.shareToken} className="btn btn-outline btn-sm">
            <ScanLine size={15} />
            Mở trang quét AR
          </Link>
          <Link href={"/custom-calendar/" + project.id} className="btn btn-ghost btn-sm">
            <ArrowLeft size={15} />
            Quay lại Studio
          </Link>
        </div>

        {filledMonths < 12 && (
          <p className="mt-5 flex items-start gap-2 border border-star/40 bg-star/8 px-4 py-3 text-sm text-star">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            Còn {12 - filledMonths} tháng chưa có ảnh. Bạn vẫn đặt được, nhưng những tờ đó sẽ in nền trống.
            <Link href={ "/custom-calendar/" + project.id} className="ml-1 underline">
              Quay lại Studio
            </Link>
          </p>
        )}
      </div>

      <div>
        <AnimatePresence mode="wait">
          {!order ? (
            <motion.form
              key="form"
              onSubmit={placeOrder}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-8"
            >
              {usesWoodBase ? (
              <div>
                <p className="spec text-muted">Bước 1 · chọn đế gỗ</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {WOOD_BASES.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setWood(item.value)}
                      className={cx(
                        "flex items-center gap-3 border p-3.5 text-left transition-colors",
                        wood === item.value ? "border-ink bg-white" : "border-line hover:border-ink",
                      )}
                    >
                      <span className="h-8 w-8 shrink-0 border border-black/10" style={{ backgroundColor: item.hex }} />
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold">{item.label}</span>
                        <span className="spec text-muted">
                          {item.extra === 0 ? "±0" : (item.extra > 0 ? "+ " : "") + formatPrice(item.extra)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              ) : (
                <div className="rounded-md border border-line bg-soft px-4 py-3.5">
                  <p className="spec text-muted">Bước 1 · quy cách</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-body">{productLineNote}</p>
                </div>
              )}

              <div>
                <p className="spec text-muted">Bước 2 · số lượng</p>
                <div className="mt-4 flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={500}
                    className="field w-32"
                    value={qtyText}
                    onChange={(event) => setQtyText(event.target.value)}
                    onBlur={() => setQtyText(String(quantity))}
                  />
                  <div className="flex flex-wrap gap-2">
                    {[1, 5, 20, 50].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setQtyText(String(value))}
                        className={cx("chip", quantity === value && "chip-active")}
                      >
                        {value} bộ
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-2.5 spec text-muted">
                  Từ 20 bộ giảm 8%, từ 50 bộ giảm 12%.
                </p>
              </div>

              <div>
                <p className="spec text-muted">Bước 3 · người nhận</p>
                <div className="mt-4 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="field-label" htmlFor="receiverName">
                        Họ tên người nhận
                      </label>
                      <input
                        id="receiverName"
                        className="field"
                        value={form.receiverName}
                        onChange={(event) => setForm({ ...form, receiverName: event.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="receiverPhone">
                        Số điện thoại
                      </label>
                      <input
                        id="receiverPhone"
                        className="field"
                        value={form.receiverPhone}
                        onChange={(event) => setForm({ ...form, receiverPhone: event.target.value })}
                        placeholder="0905 123 456"
                        inputMode="tel"
                        pattern="[0-9 .-]{10,14}"
                        required
                      />
                      <p className="mt-1.5 spec text-muted">10 số, đúng đầu số nhà mạng Việt Nam.</p>
                    </div>
                  </div>
                  <div>
                    <p className="field-label">Địa chỉ giao hàng</p>
                    <AddressPicker value={address} onChange={setAddress} />
                    <p className="mt-1.5 spec text-muted">Chọn tỉnh/thành và phường/xã theo danh sách hành chính mới, chỉ nhập tay số nhà và tên đường.</p>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="note">
                      Ghi chú cho xưởng
                    </label>
                    <textarea
                      id="note"
                      className="field"
                      rows={2}
                      value={form.note}
                      onChange={(event) => setForm({ ...form, note: event.target.value })}
                      placeholder="Giao giờ hành chính giúp mình nhé."
                    />
                  </div>
                </div>
              </div>

              <div className="border border-line bg-white p-6 rounded-md">
                <div className="space-y-2.5 text-sm">
                  <Row label={ "Đơn giá × " + quantity} value={formatPrice(pricing.unitPrice)} />
                  <Row label="Tạm tính" value={formatPrice(pricing.subtotal)} />
                  <Row label="Phí vận chuyển" value={formatPrice(SHIPPING_FEE)} />
                  {pricing.discount > 0 && (
                    <Row
                      label={ "Giảm giá số lượng (" + Math.round(pricing.discountRate * 100) + "%)"}
                      value={ "− " + formatPrice(pricing.discount)}
                      accent
                    />
                  )}
                </div>
                <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
                  <span className="spec text-muted">Tổng thanh toán</span>
                  <span className="font-bold text-3xl">{formatPrice(pricing.total)}</span>
                </div>
              </div>

              {error && (
                <p className="flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  {error}
                </p>
              )}

              <button type="submit" className="btn btn-brand btn-lg w-full" disabled={loading}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : <QrCode size={16} />}
                Tạo mã thanh toán VietQR
                {!loading && <ArrowRight size={15} />}
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="qr"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-line bg-white p-8 rounded-md"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-success" />
                <p className="spec text-success">Đơn hàng đã tạo</p>
              </div>
              <h2 className="mt-4 text-3xl">Quét mã để chuyển khoản</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Mở ứng dụng ngân hàng, quét mã bên dưới. Nội dung chuyển khoản đã điền sẵn mã đơn nên hệ thống tự đối
                soát.
              </p>

              <div className="mt-7 flex flex-col items-center border border-line p-6">
                {bank.configured ? (
                  <img src={qrLink} alt={ "Mã VietQR đơn " + order.code} className="w-56" data-testid="payment-qr" />
                ) : (
                  <p className="rounded-md border border-brand/35 bg-brand/6 px-4 py-3 text-center text-sm text-brand">
                    Tài khoản nhận tiền chưa được cấu hình. Vui lòng liên hệ hotline để được hướng dẫn chuyển khoản.
                  </p>
                )}
                {bank.configured && (
                  <div className="mt-4 w-full space-y-1 rounded-md bg-soft px-4 py-3 text-[13.5px]" data-testid="payment-account">
                    {bank.bankName && (
                      <p className="flex justify-between gap-3">
                        <span className="text-muted">Ngân hàng</span>
                        <span className="font-semibold text-ink">{bank.bankName}</span>
                      </p>
                    )}
                    <p className="flex justify-between gap-3">
                      <span className="text-muted">Số tài khoản</span>
                      <span className="font-mono font-semibold text-ink">{bank.accountNo}</span>
                    </p>
                    <p className="flex justify-between gap-3">
                      <span className="text-muted">Chủ tài khoản</span>
                      <span className="font-semibold text-ink">{bank.accountName}</span>
                    </p>
                  </div>
                )}
                <p className="mt-4 font-bold text-3xl">{formatPrice(order.total)}</p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="spec text-muted">Nội dung</span>
                  <span className="font-mono text-sm">{order.code}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(order.code);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1600);
                    }}
                    className="text-muted hover:text-ink"
                    aria-label="Sao chép mã đơn"
                  >
                    {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              <div className="mt-7 rounded-md border border-gold/40 bg-gold/8 p-5">
                <div className="flex items-center gap-2">
                  <Gift size={16} className="text-gold" />
                  <p className="text-[14px] font-semibold text-ink">Gift Link · thiệp AR gửi trước</p>
                </div>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                  Gửi liên kết này cho người nhận ngay hôm nay. Họ mở được lớp nội dung AR trên điện thoại trong lúc chờ
                  bộ lịch giấy được giao tới.
                </p>
                <div className="mt-3 flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2.5">
                  <span className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-body">{giftLink}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(giftLink);
                      setGiftCopied(true);
                      setTimeout(() => setGiftCopied(false), 1600);
                    }}
                    className="btn btn-outline btn-sm shrink-0"
                  >
                    {giftCopied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                    {giftCopied ? "Đã chép" : "Chép link"}
                  </button>
                </div>
              </div>

              <button type="button" onClick={confirmPaid} disabled={confirming} className="btn btn-brand mt-7 w-full">
                {confirming ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                Tôi đã chuyển khoản
              </button>

              <Link href={ "/tai-khoan/don-hang/" + order.code} className="btn btn-ghost mt-3 w-full">
                Theo dõi đơn hàng sau
              </Link>

              <p className="mt-6 spec text-muted">
                Ở bản chạy thử, nút xác nhận mô phỏng việc ngân hàng báo có. Khi chạy thật, webhook của cổng thanh toán
                sẽ tự chuyển đơn sang trạng thái đã xác nhận.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted">{label}</span>
      <span className={cx("tabular-nums", accent ? "text-success" : "")}>{value}</span>
    </div>
  );
}

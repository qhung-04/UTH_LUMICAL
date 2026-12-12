import type { Metadata } from "next";
import Link from "next/link";
import {
  Truck,
  RotateCcw,
  ShieldCheck,
  CreditCard,
  Lock,
  FileText,
  ArrowRight,
} from "lucide-react";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Chính sách giao hàng, đổi trả, bảo hành và thanh toán",
  alternates: { canonical: "/chinh-sach" },
  description:
    "Chính sách giao hàng, đổi trả, bảo hành, thanh toán, bảo mật và điều khoản sử dụng của LumiCal cho sản phẩm lịch in cá nhân hóa kèm nội dung thực tế tăng cường.",
};

const SECTIONS = [
  { id: "giao-hang", label: "Giao hàng", icon: Truck },
  { id: "doi-tra", label: "Đổi trả", icon: RotateCcw },
  { id: "bao-hanh", label: "Bảo hành", icon: ShieldCheck },
  { id: "thanh-toan", label: "Thanh toán", icon: CreditCard },
  { id: "bao-mat", label: "Bảo mật thông tin", icon: Lock },
  { id: "dieu-khoan", label: "Điều khoản sử dụng", icon: FileText },
];

export default async function ChinhSachPage() {
  const user = await currentUser();

  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />

      <main className="bg-paper">
        <section className="border-b border-line bg-soft">
          <div className="container-x py-10 md:py-14">
            <nav className="mb-4 text-[13px] text-muted">
              <Link href="/" className="link-brand">
                Trang chủ
              </Link>
              <span className="mx-1.5">/</span>
              <span className="text-body">Chính sách</span>
            </nav>
            <h1 className="mt-3 text-[28px] leading-[1.2] md:text-[40px]">Chính sách &amp; Điều khoản</h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted">
              LumiCal in bộ lịch để bàn theo ảnh và nội dung riêng của bạn, kèm lớp thực tế tăng cường quét bằng điện
              thoại. Vì mỗi bộ lịch là hàng cá nhân hóa theo yêu cầu, các chính sách dưới đây được viết rõ ràng để bạn
              yên tâm từ lúc đặt in đến khi nhận hàng và sử dụng lâu dài.
            </p>
          </div>
        </section>

        <section>
          <div className="container-x grid gap-8 py-10 md:py-14 lg:grid-cols-[240px_1fr] lg:gap-12">
            <aside>
              <div className="lg:sticky lg:top-[186px]">
                <p className="mb-3 text-[13px] font-semibold text-ink">Mục lục</p>
                <nav className="card divide-y divide-line overflow-hidden p-0">
                  {SECTIONS.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="flex items-center gap-2.5 px-4 py-3 text-[14px] text-body transition-colors hover:bg-soft hover:text-brand"
                    >
                      <section.icon size={16} className="shrink-0 text-muted" />
                      {section.label}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            <div className="space-y-10">
              <article id="giao-hang" className="panel scroll-mt-[186px] p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-md bg-brand-soft text-brand">
                    <Truck size={20} />
                  </span>
                  <h2 className="text-[22px] md:text-[24px]">Chính sách giao hàng</h2>
                </div>
                <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-body">
                  <p>
                    LumiCal giao hàng trên toàn quốc thông qua đối tác vận chuyển uy tín. Thời gian giao dự kiến 5–7
                    ngày làm việc kể từ khi đơn được xác nhận thanh toán đối với đơn lẻ, và 10–14 ngày làm việc với đơn
                    tập thể từ 20 bộ trở lên do cần thời gian in và gia công đế gỗ.
                  </p>
                  <ul className="space-y-2.5">
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Phí vận chuyển cố định 30.000 ₫ cho mỗi đơn nội thành và nội tỉnh; đơn liên tỉnh tính theo bảng
                        giá đối tác, hiển thị rõ ở bước thanh toán.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Thẻ lịch được bọc màng, kẹp bìa cứng và chèn xốp chống móp; đế gỗ đóng hộp riêng để tránh trầy
                        xước trong quá trình vận chuyển.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Bạn theo dõi hành trình đơn hàng theo năm trạng thái: đã đặt, đã xác nhận, đang sản xuất, đang
                        giao và đã giao.
                      </span>
                    </li>
                  </ul>
                  <p>
                    Khi nhận hàng, vui lòng quay video mở hộp để làm căn cứ nếu phát sinh khiếu nại về hư hỏng do vận
                    chuyển.
                  </p>
                </div>
              </article>

              <article id="doi-tra" className="panel scroll-mt-[186px] p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-md bg-brand-soft text-brand">
                    <RotateCcw size={20} />
                  </span>
                  <h2 className="text-[22px] md:text-[24px]">Chính sách đổi trả</h2>
                </div>
                <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-body">
                  <p>
                    Mỗi bộ lịch LumiCal được in riêng theo ảnh, lời chúc và bố cục do bạn cung cấp, nên không thể tái sử
                    dụng hay bán lại cho khách khác. Vì vậy, chúng tôi chỉ nhận đổi hoặc trả hàng trong các trường hợp
                    lỗi từ phía xưởng.
                  </p>
                  <div className="badge badge-brand">Áp dụng trong 7 ngày kể từ khi nhận hàng</div>
                  <ul className="space-y-2.5">
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>Lỗi in ấn: sai màu nghiêm trọng, lệch bố cục, mờ nhòe, thiếu thẻ so với đơn đặt.</span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>Hư hỏng do vận chuyển: thẻ rách, gãy, đế gỗ nứt vỡ, có video mở hộp làm bằng chứng.</span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>Giao nhầm sản phẩm hoặc thiếu phụ kiện so với gói đã đặt.</span>
                    </li>
                  </ul>
                  <p>
                    LumiCal in lại và giao bộ mới miễn phí cho các lỗi trên. Chúng tôi không nhận đổi trả với lý do khách
                    tự chọn sai ảnh, gõ sai lời chúc, đổi ý sau khi đã duyệt bản in, vì bạn đã xác nhận nội dung ở bước
                    duyệt trước khi thanh toán.
                  </p>
                </div>
              </article>

              <article id="bao-hanh" className="panel scroll-mt-[186px] p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-md bg-brand-soft text-brand">
                    <ShieldCheck size={20} />
                  </span>
                  <h2 className="text-[22px] md:text-[24px]">Chính sách bảo hành</h2>
                </div>
                <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-body">
                  <p>
                    LumiCal bảo hành đế gỗ và hỗ trợ duy trì nội dung số đi kèm bộ lịch, giúp món quà giữ được giá trị
                    trong suốt thời gian sử dụng.
                  </p>
                  <ul className="space-y-2.5">
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Bảo hành đế gỗ 12 tháng đối với lỗi cong vênh, bung keo, nứt rãnh trong điều kiện sử dụng bình
                        thường.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Hỗ trợ cập nhật nội dung thực tế tăng cường từ xa: bạn thay video, ghi âm hay đổi lời chúc qua
                        trang quản lý bằng mã PIN mà không cần in lại lịch, nội dung mới hiện ngay khi quét.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>Nội dung số và tệp nhận diện AR được lưu giữ tối thiểu theo gói sản phẩm cá nhân.</span>
                    </li>
                  </ul>
                  <p>
                    Bảo hành không áp dụng cho hư hỏng do ngấm nước, va đập mạnh, để nơi ẩm mốc hoặc phơi nắng trực tiếp
                    lâu ngày làm phai màu thẻ.
                  </p>
                </div>
              </article>

              <article id="thanh-toan" className="panel scroll-mt-[186px] p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-md bg-brand-soft text-brand">
                    <CreditCard size={20} />
                  </span>
                  <h2 className="text-[22px] md:text-[24px]">Chính sách thanh toán</h2>
                </div>
                <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-body">
                  <p>
                    LumiCal thanh toán qua mã VietQR động được sinh tự động theo mã đơn hàng với số tiền chính xác. Ở
                    bước đặt hàng, hệ thống hiển thị mã QR kèm nội dung chuyển khoản để bạn quét bằng ứng dụng ngân hàng.
                  </p>
                  <ul className="space-y-2.5">
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Đơn hàng chỉ được đưa vào sản xuất tự động sau khi hệ thống đối soát ngân hàng thành công (thanh
                        toán khớp lệnh qua API).
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Vui lòng giữ nguyên nội dung chuyển khoản do hệ thống cấp để việc đối soát tự động diễn ra nhanh
                        chóng.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>Xuất hóa đơn theo yêu cầu cho khách hàng doanh nghiệp và đơn tập thể.</span>
                    </li>
                  </ul>
                  <p>
                    Với đơn từ 20 bộ trở lên có giá trị lớn, LumiCal có thể áp dụng đặt cọc theo thỏa thuận trước khi
                    sản xuất.
                  </p>
                </div>
              </article>

              <article id="bao-mat" className="panel scroll-mt-[186px] p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-md bg-brand-soft text-brand">
                    <Lock size={20} />
                  </span>
                  <h2 className="text-[22px] md:text-[24px]">Bảo mật thông tin</h2>
                </div>
                <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-body">
                  <p>
                    Ảnh, video, ghi âm, lời chúc và thông tin cá nhân bạn cung cấp chỉ được dùng để sản xuất bộ lịch và
                    vận hành lớp nội dung thực tế tăng cường của chính bạn. Chúng tôi không bán, không chia sẻ dữ liệu
                    này cho bên thứ ba vì mục đích quảng cáo.
                  </p>
                  <ul className="space-y-2.5">
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>Link quét và trang quản lý được bảo vệ bằng mã token và mã PIN riêng cho mỗi bộ lịch.</span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Bạn có quyền yêu cầu gỡ nội dung số của mình khỏi hệ thống khi không còn nhu cầu sử dụng.
                      </span>
                    </li>
                  </ul>
                  <p>
                    Mật khẩu tài khoản được mã hóa một chiều; chúng tôi không lưu và không thể xem mật khẩu gốc của bạn.
                  </p>
                </div>
              </article>

              <article id="dieu-khoan" className="panel scroll-mt-[186px] p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-md bg-brand-soft text-brand">
                    <FileText size={20} />
                  </span>
                  <h2 className="text-[22px] md:text-[24px]">Điều khoản sử dụng</h2>
                </div>
                <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-body">
                  <p>
                    Khi sử dụng LumiCal, bạn cam kết cung cấp nội dung hợp pháp và chịu trách nhiệm về bản quyền của ảnh,
                    video, âm thanh cũng như lời chúc mà bạn tải lên.
                  </p>
                  <ul className="space-y-2.5">
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Không tải lên nội dung vi phạm pháp luật, dung tục hoặc xâm phạm quyền của người khác.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        LumiCal có quyền từ chối sản xuất hoặc gỡ bỏ nội dung vi phạm mà không hoàn tiền phần chi phí đã
                        phát sinh.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <ArrowRight size={16} className="mt-1 shrink-0 text-brand" />
                      <span>
                        Bạn giữ toàn bộ quyền sở hữu nội dung của mình; LumiCal chỉ xử lý kỹ thuật để in ấn và trình chiếu
                        theo yêu cầu.
                      </span>
                    </li>
                  </ul>
                  <p>
                    LumiCal có thể cập nhật các điều khoản này để phù hợp với thực tế vận hành; phiên bản mới nhất luôn
                    được đăng công khai trên trang này.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

      </main>

      <SiteFooter />
    </>
  );
}

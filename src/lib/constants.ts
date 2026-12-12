export const SITE = {
  name: "LumiCal",
  tagline: "Lịch để bàn tương tác thực tế tăng cường",
  description:
    "Thiết kế bộ lịch 12 thẻ trên đế gỗ, quét bằng điện thoại để xem video và lời nhắn hiện lên ngay trên tờ lịch.",
  hotline: "0346 809 565",
  email: "lumical.uth@gmail.com",
  school: "Trường Đại học Giao thông vận tải Thành phố Hồ Chí Minh (UTH)",
  address: "Số 2 Võ Oanh, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh",
  workingHours: "Thứ Hai – Thứ Bảy, 8h00 – 18h00",
};

export const ARTIVIVE = {
  appStore: "https://apps.apple.com/app/artivive/id1188737494",
  googlePlay: "https://play.google.com/store/apps/details?id=com.artivive",
  website: "https://artivive.com",
};

export const MONTH_LABELS = [
  "Tháng Một",
  "Tháng Hai",
  "Tháng Ba",
  "Tháng Tư",
  "Tháng Năm",
  "Tháng Sáu",
  "Tháng Bảy",
  "Tháng Tám",
  "Tháng Chín",
  "Tháng Mười",
  "Tháng Mười Một",
  "Tháng Mười Hai",
];

export const WEEKDAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export const SEASONS = [
  { value: "SPRING", label: "Mùa xuân" },
  { value: "SUMMER", label: "Mùa hè" },
  { value: "AUTUMN", label: "Mùa thu" },
  { value: "WINTER", label: "Mùa đông" },
  { value: "ALL", label: "Bốn mùa" },
] as const;

export const STYLES = [
  { value: "MINIMALIST", label: "Tối giản" },
  { value: "VINTAGE", label: "Hoài cổ" },
  { value: "LUNAR", label: "Tết cổ truyền" },
  { value: "CALLIGRAPHY", label: "Thư pháp" },
  { value: "LANDSCAPE", label: "Phong cảnh Việt Nam" },
  { value: "TRAVEL", label: "Du lịch" },
  { value: "BOTANICAL", label: "Hoa lá" },
  { value: "WATERCOLOR", label: "Màu nước" },
  { value: "FILM", label: "Phim nhựa" },
  { value: "NEWSPAPER", label: "Báo cũ" },
  { value: "ANIME", label: "Anime" },
  { value: "CHIBI", label: "Chibi" },
  { value: "KIDS", label: "Cho bé" },
  { value: "PET", label: "Thú cưng" },
  { value: "FOOD", label: "Ẩm thực" },
  { value: "ZODIAC", label: "Con giáp" },
  { value: "WEDDING", label: "Cưới hỏi" },
  { value: "CORPORATE", label: "Doanh nghiệp" },
] as const;

export const PRODUCT_LINES = [
  { value: "CARD_WOOD", label: "Lịch thẻ đế gỗ" },
  { value: "DESK_FLIP", label: "Lịch bàn lật lò xo" },
  { value: "BLOC", label: "Lịch bloc xé ngày" },
  { value: "WALL_POSTER", label: "Lịch treo tường" },
  { value: "MINI_STAND", label: "Lịch mini để bàn" },
] as const;

export const LINE_PRICES: Record<string, number> = {
  CARD_WOOD: 200000,
  DESK_FLIP: 175000,
  BLOC: 165000,
  WALL_POSTER: 160000,
  MINI_STAND: 120000,
};

export const LAYOUTS = [
  { value: "PHOTO_TOP", label: "Ảnh trên, lịch dưới" },
  { value: "CALENDAR_TOP", label: "Lịch trên, ảnh dưới" },
  { value: "PHOTO_LEFT", label: "Ảnh trái, lịch phải" },
  { value: "PHOTO_RIGHT", label: "Ảnh phải, lịch trái" },
  { value: "PHOTO_FULL", label: "Ảnh tràn nền" },
  { value: "PHOTO_SPLIT", label: "Hai ảnh ghép" },
  { value: "GRID_QUARTER", label: "Bốn ảnh ô vuông" },
  { value: "POLAROID", label: "Ảnh kiểu Polaroid" },
  { value: "STRIP_FILM", label: "Dải phim ba ảnh" },
  { value: "CIRCLE_PHOTO", label: "Ảnh bo tròn" },
  { value: "TWO_MONTH", label: "Hai tháng một tờ" },
  { value: "SIDE_NOTES", label: "Lịch kèm cột ghi chú" },
  { value: "BLOC_DAY", label: "Bloc số ngày lớn" },
] as const;

export const ORIENTATIONS = [
  { value: "PORTRAIT", label: "Dọc", ratio: "2 / 3" },
  { value: "LANDSCAPE", label: "Ngang", ratio: "4 / 3" },
  { value: "SQUARE", label: "Vuông", ratio: "1 / 1" },
  { value: "TALL", label: "Dài", ratio: "1 / 2" },
] as const;

export const ACCENT_PRESETS = [
  { value: "#C0392B", label: "Đỏ sơn mài" },
  { value: "#D6342A", label: "Đỏ Tết" },
  { value: "#E11D48", label: "Đỏ hồng lựu" },
  { value: "#EA580C", label: "Cam đất" },
  { value: "#D97706", label: "Cam hổ phách" },
  { value: "#B8894A", label: "Nhũ đồng" },
  { value: "#CA8A04", label: "Vàng nghệ" },
  { value: "#15803D", label: "Xanh lá" },
  { value: "#1F6F5C", label: "Xanh ngọc" },
  { value: "#0E7490", label: "Xanh biển" },
  { value: "#1E3A5F", label: "Xanh đêm" },
  { value: "#4F46E5", label: "Xanh tím than" },
  { value: "#7C3AED", label: "Tím lavender" },
  { value: "#9D174D", label: "Tím mận" },
  { value: "#DB2777", label: "Hồng đào" },
  { value: "#BE185D", label: "Hồng sen" },
  { value: "#6D4C41", label: "Nâu cà phê" },
  { value: "#111827", label: "Đen mực" },
] as const;

export const PAPER_PRESETS = [
  { value: "#FFFFFF", label: "Trắng tinh" },
  { value: "#FBF6EC", label: "Kem ngà" },
  { value: "#F5EDDD", label: "Kem ấm" },
  { value: "#F3E7D3", label: "Giấy dó" },
  { value: "#F7E3DC", label: "Hồng đất" },
  { value: "#EFEDE6", label: "Xám nhạt" },
  { value: "#FFF1F0", label: "Hồng phấn" },
  { value: "#FDF2E9", label: "Cam sữa" },
  { value: "#EDF4F2", label: "Xanh nhạt" },
  { value: "#EEF2FF", label: "Xanh khói" },
  { value: "#F5F3FF", label: "Tím khói" },
  { value: "#1E293B", label: "Xanh than đậm" },
] as const;

export const WOOD_BASES = [
  { value: "OAK", label: "Gỗ sồi tự nhiên", extra: 0, hex: "#B08B5C", note: "Vân sáng, cứng và nặng tay, hợp quà trang trọng." },
  { value: "PINE", label: "Gỗ thông cao cấp", extra: -10000, hex: "#D6B48A", note: "Nhẹ, màu sáng mộc mạc, hợp đơn tập thể số lượng lớn." },
  { value: "WALNUT", label: "Gỗ óc chó", extra: 40000, hex: "#5C4331", note: "Nâu trầm sang trọng, dành cho quà cao cấp." },
  { value: "NONE", label: "Không kèm đế", extra: -30000, hex: "#CFC5B6", note: "Chỉ nhận 12 thẻ rời, bạn tự dựng khung riêng." },
] as const;

export const PRODUCT_LINE_NOTES: Record<string, string> = {
  CARD_WOOD: "Bộ gồm 12 thẻ rời in hai mặt, kèm đế gỗ xẻ rãnh để dựng trên bàn.",
  DESK_FLIP: "Lịch bàn lật lò xo: các tờ đóng gáy lò xo kim loại trên chân bìa cứng hình chữ A, không dùng đế gỗ.",
  BLOC: "Lịch bloc xé ngày: khối giấy dày gắn trên tấm bìa đứng, mỗi ngày xé một tờ.",
  WALL_POSTER: "Lịch treo tường: một tờ khổ lớn treo tường bằng thanh nẹp và dây treo, không dùng đế gỗ.",
  WALL_7SHEET: "Lịch treo 7 tờ: bảy tờ đóng nẹp trên, mỗi tờ in hai tháng, treo tường bằng dây.",
  MINI_STAND: "Lịch mini để bàn: khổ nhỏ có chân chống gấp phía sau, không dùng đế gỗ.",
  POCKET: "Lịch bỏ túi: tấm nhỏ bỏ vừa ví, kèm chân chống rời để dựng trên bàn.",
};

export const FONT_FAMILIES = [
  { value: "SANS", label: "Chữ hiện đại", stack: "var(--font-bvp), system-ui, sans-serif" },
  { value: "SERIF", label: "Chữ có chân", stack: "var(--font-playfair), Georgia, serif" },
  { value: "SCRIPT", label: "Chữ viết tay", stack: "var(--font-dancing), cursive" },
  { value: "MONO", label: "Chữ máy đánh", stack: "ui-monospace, SFMono-Regular, Menlo, monospace" },
] as const;

export const NUMERAL_STYLES = [
  { value: "ARABIC", label: "Số thường" },
  { value: "ROMAN", label: "Số La Mã" },
  { value: "OUTLINE", label: "Số viền rỗng" },
] as const;

export const DESIGN_STEPS = [
  { step: 1, title: "Chọn dòng và đặt tên", detail: "Dòng sản phẩm, tên bộ lịch và năm lịch." },
  { step: 2, title: "Trang bìa", detail: "QR Tarot bìa trước, lưới 12 ảnh recap bìa sau." },
  { step: 3, title: "Studio 12 tháng", detail: "Ảnh in, video AR, Spotify hoặc ghi âm." },
  { step: 4, title: "Kiểu lịch và ngày kỷ niệm", detail: "Bố cục 12 tháng, nhật ký, ghi âm 30s, khóa ngày xem." },
  { step: 5, title: "Xem trước 3D", detail: "Xoay lật bìa và 12 tháng, thử quét AR." },
  { step: 6, title: "Thanh toán", detail: "Quét VietQR và chia sẻ link AR cho người nhận." },
] as const;

export const ORDER_STATUS = [
  { value: "PLACED", label: "Đã đặt", description: "Đơn hàng vừa được tạo, chờ xác nhận thanh toán." },
  { value: "CONFIRMED", label: "Đã xác nhận", description: "Đã nhận thanh toán, nội dung đang được duyệt." },
  { value: "IN_PRODUCTION", label: "Đang sản xuất", description: "Xưởng đang in thẻ và gia công đế gỗ." },
  { value: "SHIPPING", label: "Đang giao", description: "Đơn hàng đã bàn giao cho đơn vị vận chuyển." },
  { value: "DELIVERED", label: "Đã giao", description: "Khách hàng đã nhận được bộ lịch." },
  { value: "CANCELLED", label: "Đã hủy", description: "Đơn hàng đã bị hủy." },
] as const;

export const PAYMENT_STATUS = [
  { value: "UNPAID", label: "Chưa thanh toán" },
  { value: "PAID", label: "Đã thanh toán" },
  { value: "REFUNDED", label: "Đã hoàn tiền" },
] as const;

export const MEDIA_TYPES = [
  { value: "NONE", label: "Chỉ văn bản" },
  { value: "AUDIO", label: "Ghi âm" },
  { value: "VIDEO", label: "Video" },
] as const;

export const PRICE_RANGES = [
  { value: "lt150", label: "Dưới 150.000 ₫", min: 0, max: 149999 },
  { value: "150-250", label: "150.000 – 250.000 ₫", min: 150000, max: 250000 },
  { value: "gt250", label: "Trên 250.000 ₫", min: 250001, max: 99000000 },
] as const;

export const SORT_OPTIONS = [
  { value: "popular", label: "Phổ biến nhất" },
  { value: "new", label: "Mới nhất" },
  { value: "price-asc", label: "Giá thấp đến cao" },
  { value: "price-desc", label: "Giá cao đến thấp" },
] as const;

export const SHIPPING_FEE = 30000;

export const PRINT_SPEC = {
  dpi: 300,
  widthMm: 100,
  heightMm: 150,
  bleedMm: 2,
};

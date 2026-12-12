export type Language = "vi" | "en";

export const LANGUAGE_STORAGE_KEY = "lumical-language";

type ChromeDictionary = {
  hotline: string;
  shipping: string;
  freeDesign: string;
  trackOrder: string;
  support: string;
  scanDemo: string;
  signIn: string;
  designNow: string;
  myAccount: string;
  myCalendars: string;
  orders: string;
  settings: string;
  adminPanel: string;
  signOut: string;
  openMenu: string;
  nav: {
    home: string;
    about: string;
    blog: string;
    catalog: string;
    guide: string;
    contact: string;
    policy: string;
  };
};

export const CHROME_COPY: Record<Language, ChromeDictionary> = {
  vi: {
    hotline: "Hotline",
    shipping: "Giao toàn quốc 5–7 ngày",
    freeDesign: "Miễn phí thiết kế và đổi nội dung AR",
    trackOrder: "Tra cứu đơn hàng",
    support: "Hỗ trợ",
    scanDemo: "Quét thử AR",
    signIn: "Đăng nhập",
    designNow: "Thiết kế lịch",
    myAccount: "Tài khoản của tôi",
    myCalendars: "Bộ lịch của tôi",
    orders: "Đơn hàng",
    settings: "Cài đặt",
    adminPanel: "Bảng quản trị",
    signOut: "Đăng xuất",
    openMenu: "Mở menu",
    nav: {
      home: "Trang chủ",
      about: "Về chúng tôi",
      blog: "Câu chuyện",
      catalog: "Danh mục sản phẩm",
      guide: "Hướng dẫn",
      contact: "Liên hệ",
      policy: "Chính sách",
    },
  },
  en: {
    hotline: "Hotline",
    shipping: "Nationwide delivery in 5–7 days",
    freeDesign: "Free design and unlimited AR content updates",
    trackOrder: "Track my order",
    support: "Support",
    scanDemo: "Try AR scan",
    signIn: "Sign in",
    designNow: "Design a calendar",
    myAccount: "My account",
    myCalendars: "My calendars",
    orders: "Orders",
    settings: "Settings",
    adminPanel: "Admin panel",
    signOut: "Sign out",
    openMenu: "Open menu",
    nav: {
      home: "Home",
      about: "About us",
      blog: "Stories",
      catalog: "Product catalog",
      guide: "How it works",
      contact: "Contact",
      policy: "Policies",
    },
  },
};

export type ChromeCopy = ChromeDictionary;

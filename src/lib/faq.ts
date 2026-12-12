export type FaqCopy = {
  question: string;
  answer: string;
};

// Keep the widget's answers aligned with the public FAQ accordion. The home page
// continues to own the FAQ JSON-LD payload; this small copy is UI-only.
export const FAQ_VI: FaqCopy[] = [
  {
    question: "Lịch AR là gì?",
    answer:
      "Lịch AR là lịch để bàn in ảnh thật trên giấy, gắn thêm một lớp nội dung số. Khi hướng camera điện thoại vào tấm ảnh in bằng ứng dụng Artivive, video kỷ niệm, âm thanh và ngày đặc biệt bạn cài sẵn sẽ hiện ngay trên mặt giấy.",
  },
  {
    question: "Người nhận cần cài gì để quét lịch?",
    answer:
      "Người nhận tải ứng dụng Artivive miễn phí trên App Store hoặc Google Play, mở ứng dụng và hướng camera vào tấm ảnh in trên tờ lịch. Video kỷ niệm, âm thanh và ngày kỷ niệm đặc biệt sẽ hiện ngay trên mặt giấy.",
  },
  {
    question: "In rồi thì đổi video được không?",
    answer:
      "Được. Mỗi bộ lịch có một trang quản lý riêng mở bằng mã PIN. Bạn thay video, ghi âm hay lời nhắn lúc nào cũng được, nội dung đổi ngay mà không phải in lại thẻ.",
  },
  {
    question: "Chất lượng in có đảm bảo không?",
    answer:
      "Hệ thống tự xuất file 300 DPI hệ màu CMYK, có lề tràn 2 mm và vạch căn xén. Nếu ảnh bạn tải lên nhỏ hơn 1500 × 2000 px, Studio cảnh báo ngay tại bước tải để bạn đổi ảnh khác.",
  },
  {
    question: "Vì sao thẻ lịch phải cán màng mờ?",
    answer:
      "Màng bóng phản chiếu đèn phòng làm camera mất điểm đặc trưng và AR bị giật. Màng mờ triệt tiêu phản chiếu nên ứng dụng nhận diện ổn định ở mọi điều kiện ánh sáng trong nhà.",
  },
  {
    question: "Bao lâu thì nhận được lịch?",
    answer:
      "Sau khi thanh toán, đơn đi qua năm trạng thái: đã đặt, đã xác nhận, đang sản xuất, đang giao, đã giao. Thường mất 5–7 ngày làm việc cho đơn lẻ và 10–14 ngày cho đơn tập thể trên 20 bộ.",
  },
];

export const FAQ_EN: FaqCopy[] = [
  {
    question: "What is an AR calendar?",
    answer:
      "An AR calendar is a desk calendar printed with real photos plus a digital layer. Point your phone camera at the printed photo with the Artivive app and the memory video, sound and special dates you set up appear right on the paper.",
  },
  {
    question: "What does the recipient need to scan the calendar?",
    answer:
      "The recipient can download the free Artivive app from the App Store or Google Play, open it and point the camera at a printed calendar photo. The memory video, sound and special date appear on the paper.",
  },
  {
    question: "Can I change a video after printing?",
    answer:
      "Yes. Each calendar set has a private management page protected by a PIN. You can replace the video, recording or message at any time without reprinting the card.",
  },
  {
    question: "Is the print quality guaranteed?",
    answer:
      "The system exports 300 DPI CMYK files with 2 mm bleed and crop marks. If an uploaded photo is smaller than 1500 × 2000 px, Studio warns you before you continue.",
  },
  {
    question: "Why use matte lamination on the cards?",
    answer:
      "Glossy reflections can make the camera lose tracking points and cause AR to stutter. Matte lamination reduces glare so recognition stays stable in indoor light.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "After payment, an order moves through five statuses: placed, confirmed, in production, shipping and delivered. Single orders usually take 5–7 business days; groups of more than 20 sets take 10–14 days.",
  },
];

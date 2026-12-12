import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ALL_TEMPLATES } from "./all-templates";
import { unsplash } from "./photos";

const prisma = new PrismaClient();

function photo(seed: string, width = 900, height = 1200) {
  return "https://picsum.photos/seed/" + seed + "/" + width + "/" + height;
}


function avatar(seed: string) {
  return (
    "https://api.dicebear.com/9.x/notionists/svg?seed=" +
    encodeURIComponent(seed) +
    "&backgroundColor=f1eae0,e8dece,faf6f0"
  );
}

const SAMPLE_VIDEO = "https://res.cloudinary.com/demo/video/upload/q_auto/dog.mp4";
const SAMPLE_VIDEO_2 = "https://res.cloudinary.com/demo/video/upload/q_auto/elephants.mp4";
const SAMPLE_AUDIO = "https://res.cloudinary.com/demo/video/upload/dog.mp3";
const SAMPLE_TARGET = "https://cdn.jsdelivr.net/gh/hiukim/mind-ar-js@1.2.5/examples/image-tracking/assets/card-example/card.mind";
const SAMPLE_TARGET_IMAGE = "https://cdn.jsdelivr.net/gh/hiukim/mind-ar-js@1.2.5/examples/image-tracking/assets/card-example/card.png";


const tarotCards = [
  { name: "Kẻ Khờ", keyword: "Khởi đầu", message: "Tháng này hợp để bắt đầu một việc bạn đã ấp ủ rất lâu. Đừng chờ đủ điều kiện mới đi." },
  { name: "Nhà Ảo Thuật", keyword: "Chủ động", message: "Bạn đang có đủ thứ mình cần, chỉ là chưa sắp xếp lại. Hãy bày chúng ra bàn." },
  { name: "Nữ Tư Tế", keyword: "Trực giác", message: "Có một điều bạn đã linh cảm từ lâu. Tháng này linh cảm đó sẽ được xác nhận." },
  { name: "Hoàng Hậu", keyword: "Nuôi dưỡng", message: "Hãy chăm sóc bản thân trước rồi mới chăm người khác. Đây là tháng của sự dịu dàng." },
  { name: "Hoàng Đế", keyword: "Kỷ luật", message: "Một chút kỷ luật trong tháng này sẽ đổi lấy rất nhiều tự do ở tháng sau." },
  { name: "Giáo Hoàng", keyword: "Học hỏi", message: "Sẽ có người xuất hiện và dạy bạn một điều quan trọng. Hãy để mình được dạy." },
  { name: "Đôi Tình Nhân", keyword: "Lựa chọn", message: "Một quyết định về tình cảm đang chờ. Chọn điều làm bạn nhẹ lòng, không phải điều dễ giải thích." },
  { name: "Cỗ Xe", keyword: "Tiến tới", message: "Đường đã thông. Việc còn lại chỉ là giữ tay lái và đừng nhìn lại quá nhiều." },
  { name: "Sức Mạnh", keyword: "Bền bỉ", message: "Sức mạnh của bạn tháng này nằm ở sự mềm mỏng chứ không phải sự cứng rắn." },
  { name: "Ẩn Sĩ", keyword: "Tĩnh lặng", message: "Cho phép mình vắng mặt một chút. Câu trả lời chỉ đến khi xung quanh đủ yên." },
  { name: "Bánh Xe Số Phận", keyword: "Chuyển vận", message: "Một điều bất ngờ sẽ tới và nó tốt hơn kế hoạch cũ của bạn." },
  { name: "Công Lý", keyword: "Cân bằng", message: "Điều bạn cho đi trong năm qua sẽ quay về đúng lúc bạn cần nhất." },
  { name: "Người Treo Ngược", keyword: "Đổi góc nhìn", message: "Thử nhìn vấn đề từ phía ngược lại. Bạn sẽ thấy nó không lớn như mình tưởng." },
  { name: "Tái Sinh", keyword: "Kết thúc", message: "Có một chương cần đóng lại trong tháng này. Đóng lại không phải là mất đi." },
  { name: "Tiết Độ", keyword: "Điều hòa", message: "Đừng vội. Pha loãng mọi thứ ra một chút, mọi việc sẽ dễ uống hơn." },
  { name: "Gã Khổng Lồ", keyword: "Buông bỏ", message: "Thứ đang giữ chân bạn thật ra không hề khóa. Bạn chỉ quên là mình có thể đứng dậy." },
  { name: "Tòa Tháp", keyword: "Đổ vỡ", message: "Một thứ sụp xuống để bạn thấy được phần nền vẫn còn rất chắc." },
  { name: "Ngôi Sao", keyword: "Hy vọng", message: "Tháng này trời sáng trở lại. Hãy ước một điều thật cụ thể." },
  { name: "Mặt Trăng", keyword: "Mơ hồ", message: "Chưa rõ ràng thì chưa cần quyết. Cho mình thêm vài tuần nữa." },
  { name: "Mặt Trời", keyword: "Rực rỡ", message: "Tháng của những tin vui. Hãy để người khác thấy bạn đang hạnh phúc." },
  { name: "Phán Xét", keyword: "Thức tỉnh", message: "Bạn sắp hiểu ra vì sao mọi chuyện năm qua lại diễn ra như vậy." },
  { name: "Thế Giới", keyword: "Trọn vẹn", message: "Một vòng tròn khép lại đẹp đẽ. Bạn xứng đáng được nghỉ ngơi và tự hào." },
];

const monthContent = [
  { caption: "Mùng một ở nhà", wish: "Năm mới rồi, chúc mình bớt lo và nhiều tiếng cười hơn năm ngoái." },
  { caption: "Chuyến xe về quê", wish: "Cảm ơn vì đã luôn đợi mình ở nhà ga đó." },
  { caption: "Sinh nhật của em", wish: "Tuổi mới bình an, muốn gì được nấy, và luôn có anh ở đây." },
  { caption: "Cà phê chiều thứ Bảy", wish: "Những buổi chiều bình thường mới là thứ mình nhớ nhất." },
  { caption: "Ngày tốt nghiệp", wish: "Bốn năm không dễ nhưng tụi mình đã đi hết cùng nhau." },
  { caption: "Biển Mỹ Khê 5 giờ sáng", wish: "Hẹn năm sau lại dậy sớm đi ngắm bình minh nhé." },
  { caption: "Căn bếp mùa mưa", wish: "Món canh chua đó, mình học được từ mẹ." },
  { caption: "Ngày đầu đi làm", wish: "Sợ thì có sợ, nhưng mình sẽ ổn thôi." },
  { caption: "Trung thu ở xóm cũ", wish: "Đèn ông sao năm nay vẫn sáng như hồi bé." },
  { caption: "Đám cưới bạn thân", wish: "Hạnh phúc nha, tao khóc thật đấy chứ không đùa." },
  { caption: "Chuyến đi Đà Lạt", wish: "Lạnh gần chết mà vui gần chết." },
  { caption: "Đêm giao thừa", wish: "Một năm nữa lại qua. Cảm ơn vì vẫn còn nắm tay nhau." },
];

const wishPeople = [
  ["Vũ Hoàng Nam", "Bạn cấp ba", "Ông vẫn nợ tôi một chầu trà sữa từ 2019 đấy. Chúc mừng năm mới!"],
  ["Bùi Thảo Nguyên", "Bạn học", "Chúc Nguyên luôn giữ được cái cười đó, nó cứu cả lớp mình nhiều lần lắm."],
  ["Hoàng Đức Phúc", "Anh trai", "Em cứ đi đi, ở nhà có anh lo. Năm mới mạnh giỏi nha em."],
  ["Ngô Bảo Quyên", "Bạn thân", "Người bạn tuyệt vời nhất mình từng có. Chúc cậu một năm thật nhẹ nhàng."],
  ["Đặng Thanh Sơn", "Bạn cùng đội", "Đội mình vô địch được là nhờ ông. Năm mới chiến tiếp nha!"],
  ["Lý Minh Tâm", "Cô giáo", "Cô chúc em luôn giữ được sự tử tế của mình dù đi đến đâu."],
  ["Trịnh Hà Trang", "Bạn thân", "Nhớ hồi tụi mình trốn học đi ăn bánh tráng không? Chúc mừng năm mới nha bà."],
  ["Cao Anh Tuấn", "Đồng nghiệp", "Chúc anh năm mới dự án nào cũng chạy mượt, không còn bug production."],
  ["Dương Thùy Vân", "Chị họ", "Chị chúc em năm nay tìm được người thương em thật lòng nhé."],
  ["Phan Quang Vinh", "Bạn đại học", "Bốn năm cùng lớp, cảm ơn vì đã cho tôi mượn vở không dưới trăm lần."],
  ["Mai Ngọc Yến", "Bạn cùng phòng", "Chúc Yến năm mới da đẹp, tóc dài, và không còn phải làm thêm ca đêm."],
  ["Tạ Hữu Đạt", "Bạn nối khố", "Từ hồi mẫu giáo tới giờ, ông vẫn là thằng bạn tốt nhất của tôi."],
  ["Chu Diệu Linh", "Em họ", "Chị ơi năm nay chị nhớ về sớm chơi với em nha!"],
  ["Nguyễn Hải Đăng", "Trưởng nhóm", "Cảm ơn em vì một năm cực kỳ đáng nhớ cùng cả nhóm."],
  ["Võ Thị Kim Ngân", "Bạn học", "Chúc bạn năm mới an yên, làm được điều mình thích và sống thật thoải mái."],
  ["Lâm Tuấn Kiệt", "Bạn thân", "Anh em mình còn nợ nhau một chuyến phượt xuyên Việt đấy."],
  ["Hồ Bích Ngọc", "Bạn cùng lớp", "Chúc Ngọc luôn xinh và luôn vui như hồi cấp ba nha."],
  ["Đinh Trọng Nghĩa", "Bạn cùng đội", "Năm mới mong tụi mình vẫn còn giữ được nhóm chat này."],
  ["Trương Mỹ Duyên", "Bạn thân", "Chúc cậu năm nay đủ can đảm làm điều cậu vẫn hoãn lại mãi."],
  ["Phùng Văn Lộc", "Chú", "Chú chúc cháu năm mới mạnh khỏe, công việc thuận buồm xuôi gió."],
  ["Nguyễn Thị Hồng", "Mẹ", "Mẹ chỉ mong con khỏe mạnh và ăn uống đầy đủ. Nhớ về nhà nghe con."],
  ["Trần Văn Hùng", "Bố", "Cứ mạnh dạn mà đi, sai thì làm lại. Bố luôn ở đây."],
  ["Lê Quốc Đạt", "Bạn đồng hành", "Cảm ơn vì đã đi cùng mình suốt một năm dài như vậy."],
];

async function main() {
  await prisma.scanLog.deleteMany();
  await prisma.reaction.deleteMany();
  await prisma.orderEvent.deleteMany();
  await prisma.order.deleteMany();
  await prisma.wish.deleteMany();
  await prisma.specialDate.deleteMany();
  await prisma.monthPage.deleteMany();
  await prisma.calendarProject.deleteMany();
  await prisma.template.deleteMany();
  await prisma.tarotCard.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("123456", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@postcraft.vn",
      password,
      name: "Quản trị viên LumiCal",
      phone: "0905123456",
      role: "ADMIN",
      avatarUrl: avatar("admin-postcraft"),
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "khachhang@gmail.com",
      name: "Trần Nguyễn Quốc Hùng",
      phone: "0905222333",
      password,
      role: "CUSTOMER",
      avatarUrl: avatar("customer-0"),
    },
  });

  const createdTemplates = [];
  for (let index = 0; index < ALL_TEMPLATES.length; index += 1) {
    const { photo: photoIndex, gallery, ...item } = ALL_TEMPLATES[index];
    const landscape = item.orientation === "LANDSCAPE" || item.orientation === "SQUARE";
    const width = landscape ? 1200 : 900;
    const height = landscape ? 900 : 1200;

    const created = await prisma.template.create({
      data: {
        ...item,
        coverUrl: unsplash(photoIndex, width, height),
        galleryUrls: JSON.stringify(gallery.map((item) => unsplash(item, 900, 900))),
        sortOrder: index,
      },
    });
    createdTemplates.push(created);
  }

  for (let index = 0; index < tarotCards.length; index += 1) {
    await prisma.tarotCard.create({
      data: {
        ...tarotCards[index],
        imageUrl: unsplash(index + 1, 600, 1000),
        sortOrder: index,
      },
    });
  }

  const DEMO_PHOTOS = [10, 41, 35, 19, 28, 7, 16, 22, 27, 30, 3, 5];

  const year = 2026;

  const demoProject = await prisma.calendarProject.create({
    data: {
      userId: customer.id,
      templateId: (createdTemplates.find((item) => item.slug === "tet-son-mai") ?? createdTemplates[0]).id,
      title: "Lịch kỷ niệm nhà mình 2026",
      year,
      recipientName: "Gia đình Quốc Hùng",
      coverMessage: "Một năm nữa lại qua, cảm ơn vì vẫn còn nhau.",
      woodBase: "OAK",
      layout: "PHOTO_TOP",
      accentColor: "#C0392B",
      paperColor: "#FBF3E7",
      showLunar: true,
      status: "ORDERED",
      shareToken: "demo2026",
      manageToken: "manage2026",
      managePin: "246810",
      contributeToken: "gopy2026",
      contributeOpen: true,
      contributeNote: "Cả nhà gửi giúp mình một lời chúc để in vào lịch Tết năm nay nhé!",
      notifyEmail: customer.email,
      recapMusicUrl: SAMPLE_AUDIO,
    },
  });

  for (let month = 1; month <= 12; month += 1) {
    const content = monthContent[month - 1];
    const unlockAt = month >= 10 ? new Date(year, month - 1, 1) : null;
    await prisma.monthPage.create({
      data: {
        projectId: demoProject.id,
        month,
        imageUrl: month === 1 ? SAMPLE_TARGET_IMAGE : unsplash(DEMO_PHOTOS[month - 1], 1200, 1600),
        targetUrl: month === 3 ? null : SAMPLE_TARGET,
        videoUrl: month % 2 === 0 ? SAMPLE_VIDEO_2 : SAMPLE_VIDEO,
        audioUrl: SAMPLE_AUDIO,
        caption: content.caption,
        wishText: content.wish,
        spotifyUrl: month % 3 === 0 ? "https://open.spotify.com/track/1lCRw5FEZ1gPDNPzy1K4zW" : null,
        unlockAt,
      },
    });
  }

  const specialDates = [
    { month: 1, day: 1, title: "Tết dương lịch", note: "Bắt đầu một năm mới cùng nhau.", icon: "sparkles" },
    { month: 2, day: 14, title: "Ngày mình quen nhau", note: "Quán cà phê nhỏ ở đường Bạch Đằng, 2019.", icon: "heart" },
    { month: 3, day: 8, title: "Sinh nhật mẹ", note: "Năm nay nhớ về sớm nấu cơm cho mẹ.", icon: "cake" },
    { month: 5, day: 20, title: "Ngày tốt nghiệp", note: "Bốn năm đại học khép lại ở sân trường hôm đó.", icon: "star" },
    { month: 7, day: 4, title: "Thôi nôi bé Bơ", note: "Bé bốc được cây bút, cả nhà cười muốn xỉu.", icon: "cake" },
    { month: 9, day: 2, title: "Chuyến đi đầu tiên", note: "Hà Giang, ba ngày mưa mà vui nhất năm.", icon: "star" },
    { month: 11, day: 20, title: "Ngày nhà giáo", note: "Về thăm lại thầy chủ nhiệm cấp ba.", icon: "sparkles" },
    { month: 12, day: 31, title: "Đêm giao thừa", note: "Đếm ngược cùng nhau ở ban công tầng bốn.", icon: "heart" },
  ];

  for (const item of specialDates) {
    await prisma.specialDate.create({
      data: { ...item, projectId: demoProject.id, photoUrl: unsplash(item.month * 3 + item.day, 900, 700) },
    });
  }

  for (let index = 0; index < wishPeople.length; index += 1) {
    const [name, relation, message] = wishPeople[index];
    await prisma.wish.create({
      data: {
        projectId: demoProject.id,
        name,
        relation,
        avatarUrl: avatar(name),
        message,
        mediaUrl: index % 4 === 0 ? SAMPLE_AUDIO : index % 7 === 0 ? SAMPLE_VIDEO : null,
        mediaType: index % 4 === 0 ? "AUDIO" : index % 7 === 0 ? "VIDEO" : "NONE",
        month: (index % 12) + 1,
        status: index >= wishPeople.length - 3 ? "PENDING" : "APPROVED",
      },
    });
  }

  for (let index = 0; index < 9; index += 1) {
    await prisma.reaction.create({
      data: {
        projectId: demoProject.id,
        month: (index % 12) + 1,
        viewerName: wishPeople[index][0],
        isRead: index > 4,
      },
    });
  }

  for (let index = 0; index < 24; index += 1) {
    await prisma.scanLog.create({
      data: {
        projectId: demoProject.id,
        month: (index % 12) + 1,
        device: index % 2 === 0 ? "iPhone Safari" : "Android Chrome",
        createdAt: new Date(Date.now() - index * 3600000 * 7),
      },
    });
  }

  const orderSeeds = [
    { status: "DELIVERED", payment: "PAID", quantity: 2, daysAgo: 40 },
    { status: "PLACED", payment: "UNPAID", quantity: 1, daysAgo: 1 },
  ];

  const statusFlow = ["PLACED", "CONFIRMED", "IN_PRODUCTION", "SHIPPING", "DELIVERED"];

  for (let index = 0; index < orderSeeds.length; index += 1) {
    const seed = orderSeeds[index];
    const project = demoProject;
    const template = createdTemplates.find((item) => item.id === project.templateId)!;
    const unitPrice = template.basePrice;
    const total = unitPrice * seed.quantity + 30000;
    const createdAt = new Date(Date.now() - seed.daysAgo * 86400000);

    const order = await prisma.order.create({
      data: {
        code: "PC26" + String(1000 + index * 137),
        userId: project.userId,
        projectId: project.id,
        templateId: template.id,
        quantity: seed.quantity,
        woodBase: project.woodBase,
        unitPrice,
        shippingFee: 30000,
        total,
        status: seed.status,
        paymentStatus: seed.payment,
        receiverName: "Người nhận đơn " + (index + 1),
        receiverPhone: "09052223" + String(10 + index),
        address: "Số " + (12 + index * 7) + " Nguyễn Tri Phương, Phường Diên Hồng, Thành phố Hồ Chí Minh",
        note: index % 2 === 0 ? "Giao giờ hành chính giúp mình nhé." : null,
        paidAt: seed.payment === "PAID" ? createdAt : null,
        createdAt,
      },
    });

    const reachedIndex = statusFlow.indexOf(seed.status);
    const steps = reachedIndex >= 0 ? statusFlow.slice(0, reachedIndex + 1) : ["PLACED", "CANCELLED"];
    for (let stepIndex = 0; stepIndex < steps.length; stepIndex += 1) {
      await prisma.orderEvent.create({
        data: {
          orderId: order.id,
          status: steps[stepIndex],
          note: steps[stepIndex] === "CANCELLED" ? "Khách đổi ý, đã hoàn tiền." : null,
          createdAt: new Date(createdAt.getTime() + stepIndex * 86400000),
        },
      });
    }
  }

  console.log("Đã tạo dữ liệu mẫu:");
  console.log("- Người dùng: 2 (1 quản trị + 1 khách hàng)");
  console.log("- Mẫu lịch: " + createdTemplates.length);
  console.log("- Lá Tarot: " + tarotCards.length);
  console.log("- Dự án lịch: 1");
  console.log("- Đơn hàng: " + orderSeeds.length);
  console.log("- Quản trị viên: " + admin.email + " / 123456");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

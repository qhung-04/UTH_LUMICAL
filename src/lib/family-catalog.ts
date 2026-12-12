export type PhotoRef = { source: "unsplash" | "pexels"; id: string };

export type CatalogEntry = {
  fromSlugs: string[];
  slug: string;
  productLine: "CARD_WOOD" | "DESK_FLIP" | "BLOC" | "WALL_POSTER" | "MINI_STAND";
  name: string;
  description: string;
  style: string;
  season: string;
  badge: string | null;
  cover: PhotoRef;
  gallery: PhotoRef[];
};

const u = (id: string): PhotoRef => ({ source: "unsplash", id });
const p = (id: string): PhotoRef => ({ source: "pexels", id });

export const CATALOG_PHOTOS = {
  tetDoorway: p("36249211"),
  pinkAoDaiFamily: p("37764206"),
  motherDaughterPink: p("37702095"),
  threeGenerations: u("photo-1598690419800-8100e015ff2c"),
  babyLifted: u("photo-1612102965333-2f07b77f4cda"),
  womanPortrait: u("photo-1524504388940-b1c1722653e1"),
  grandparentsPark: p("31598460"),
  familyDinner: u("photo-1576089073624-b5751a8f4de9"),
  hoiAnBridge: p("35343312"),
  fatherChild: u("photo-1549068294-04a001ee0638"),
  boardGame: u("photo-1577897113292-3b95936e5206"),
  tetTable: p("35990342"),
  redAoDaiFamily: p("32212350"),
  motherBabyYellow: u("photo-1559035843-e20a3b69c7a1"),
  motherSonField: p("1660234"),
  coupleCorgi: p("29326920"),
  longevityParty: p("35986841"),
  templeGate: p("35343296"),
  familyHouse: p("36814441"),
  familySitting: p("33936291"),
  templeWalk: p("35343306"),
  weddingBalloons: u("photo-1511285560929-80b456fea0bc"),
  motherLiftChild: p("32575092"),
  stripedPortrait: u("photo-1544005313-94ddf0286df2"),
  coupleLotus: p("29449581"),
  motherBabyPink: p("20434332"),
  coupleHanoi: p("33388967"),
  hoodiePortrait: u("photo-1517841905240-472988babdf9"),
  babyCloseUp: p("17264673"),
  sistersAoDai: p("37764165"),
  familyHouseAlt: p("36814448"),
  motherKidWalk: p("36221828"),
  motherDaughterFloor: p("10554837"),
  motherDaughterPortrait: u("photo-1780329940878-c9b6d3f32c14"),
  familyDinnerAlt: u("photo-1577896850561-dc005e5b5689"),
  fatherKiss: u("photo-1536541667880-3945b221a85d"),
  motherKidsTablet: u("photo-1476703993599-0035a21b17a9"),
  beachFamily: u("photo-1511895426328-dc8714191300"),
  weddingRings: u("photo-1465495976277-4387d4b0b4c6"),
  weddingBouquet: u("photo-1519741497674-611481863552"),
  motherBabyTraditional: p("30123495"),
  motherBabyClose: p("20152641"),
  motherToddlerBamboo: p("1765421"),
  motherPiggyback: p("32842394"),
  sonKissMother: p("4473807"),
  shortHairPortrait: u("photo-1438761681033-6461ffad8d80"),
  curlyPortrait: u("photo-1499996860823-5214fcc65f8f"),
  smilePortrait: u("photo-1531123897727-8f129e1688ce"),
} as const;

const P = CATALOG_PHOTOS;

export const FAMILY_CATALOG: CatalogEntry[] = [
  {
    fromSlugs: ["tet-son-mai"],
    slug: "tet-sum-vay-nha-minh",
    productLine: "CARD_WOOD",
    name: "Tết Sum Vầy Nhà Mình",
    description:
      "Mười hai tấm thẻ cho những lần cả nhà quây quần: bữa cơm tất niên, sáng mùng một áo dài, lời chúc của ông bà. Đỏ son ấm áp, hợp làm quà biếu Tết.",
    style: "LUNAR",
    season: "SPRING",
    badge: "Bán chạy",
    cover: P.tetDoorway,
    gallery: [P.tetTable, P.longevityParty, P.redAoDaiFamily],
  },
  {
    fromSlugs: ["tet-hoa-mai-vang"],
    slug: "gia-dinh-ao-dai",
    productLine: "CARD_WOOD",
    name: "Gia Đình Áo Dài",
    description:
      "Bố, mẹ và con cùng diện áo dài chụp chung một khung hình. Mỗi tháng một tấm ảnh gia đình, quét lên là đoạn phim hậu trường buổi chụp hiện ngay trên giấy.",
    style: "LUNAR",
    season: "SPRING",
    badge: null,
    cover: P.pinkAoDaiFamily,
    gallery: [P.familyHouse, P.sistersAoDai, P.familyHouseAlt],
  },
  {
    fromSlugs: ["tet-hoa-dao-mien-bac"],
    slug: "me-va-con-gai",
    productLine: "CARD_WOOD",
    name: "Mẹ Và Con Gái",
    description:
      "Món quà dành riêng cho hai mẹ con: những lần tết tóc, dạo phố, mặc đồ đôi. Nền kem nhẹ nhàng để khuôn mặt hai người luôn là điểm sáng của tờ lịch.",
    style: "MINIMALIST",
    season: "ALL",
    badge: null,
    cover: P.motherDaughterPink,
    gallery: [P.motherKidWalk, P.motherDaughterFloor, P.motherDaughterPortrait],
  },
  {
    fromSlugs: ["giay-do-hoai-co"],
    slug: "album-ba-the-he",
    productLine: "CARD_WOOD",
    name: "Album Ba Thế Hệ",
    description:
      "Ông bà, bố mẹ và các cháu trên cùng một bộ lịch. Giấy tông hoài cổ giữ lại cảm giác album ảnh gia đình ngày xưa, kèm giọng kể chuyện của ông bà khi quét.",
    style: "VINTAGE",
    season: "ALL",
    badge: null,
    cover: P.threeGenerations,
    gallery: [P.grandparentsPark, P.tetDoorway, P.longevityParty],
  },
  {
    fromSlugs: ["toi-gian-ban-trang"],
    slug: "nhat-ky-cua-con",
    productLine: "CARD_WOOD",
    name: "Nhật Ký Của Con",
    description:
      "Mười hai tháng lớn lên của bé: lần đầu biết lẫy, biết cười, biết gọi mẹ. Mỗi tờ lịch là một trang nhật ký, quét vào để xem lại thước phim nhỏ của con.",
    style: "KIDS",
    season: "ALL",
    badge: null,
    cover: P.babyLifted,
    gallery: [P.babyCloseUp, P.motherBabyPink, P.motherBabyYellow],
  },
  {
    fromSlugs: ["phim-nhua-35mm"],
    slug: "thanh-xuan-cua-toi",
    productLine: "CARD_WOOD",
    name: "Thanh Xuân Của Tôi",
    description:
      "Bộ lịch cá nhân cho chính bạn: mười hai bức chân dung, mười hai cột mốc của một năm. Khung dải phim giữ nét hoài niệm, hợp tự tặng mình hoặc làm quà sinh nhật.",
    style: "FILM",
    season: "ALL",
    badge: null,
    cover: P.womanPortrait,
    gallery: [P.stripedPortrait, P.hoodiePortrait, P.curlyPortrait],
  },
  {
    fromSlugs: ["ban-lat-cong-so"],
    slug: "bo-me-la-nha",
    productLine: "DESK_FLIP",
    name: "Bố Mẹ Là Nhà",
    description:
      "Lịch bàn lật tặng bố mẹ, đặt ngay cạnh bàn uống trà. Ảnh cả nhà mỗi tháng kèm một đoạn ghi âm con cháu gửi lời hỏi thăm khi đi xa.",
    style: "MINIMALIST",
    season: "ALL",
    badge: "Quà tặng bố mẹ",
    cover: P.grandparentsPark,
    gallery: [P.redAoDaiFamily, P.longevityParty, P.familyDinner],
  },
  {
    fromSlugs: ["ban-lat-ghi-chu"],
    slug: "nhat-ky-gia-dinh",
    productLine: "DESK_FLIP",
    name: "Nhật Ký Gia Đình",
    description:
      "Nửa trang ảnh, nửa trang ghi chú để cả nhà cùng viết: lịch học của con, ngày giỗ, ngày cưới bố mẹ. Quét ảnh để mở video những bữa cơm chung.",
    style: "MINIMALIST",
    season: "ALL",
    badge: null,
    cover: P.familyDinner,
    gallery: [P.familyDinnerAlt, P.boardGame, P.tetTable],
  },
  {
    fromSlugs: ["ban-lat-phong-canh"],
    slug: "hanh-trinh-ca-nha",
    productLine: "DESK_FLIP",
    name: "Hành Trình Cả Nhà",
    description:
      "Những chuyến đi chơi của gia đình xếp thành mười hai khung ảnh Polaroid: Hội An, biển mùa hè, quê ngoại. Mỗi tháng quét lên là thước phim chuyến đi đó.",
    style: "TRAVEL",
    season: "ALL",
    badge: null,
    cover: P.hoiAnBridge,
    gallery: [P.templeWalk, P.beachFamily, P.templeGate],
  },
  {
    fromSlugs: ["ban-lat-thuong-hieu"],
    slug: "bo-va-con",
    productLine: "DESK_FLIP",
    name: "Bố Và Con",
    description:
      "Dành cho những ông bố ít nói nhưng thương con nhiều. Ảnh bố bế con, cõng con, dạy con đạp xe, kèm lời nhắn bố gửi mà ngày thường chưa kịp nói.",
    style: "KIDS",
    season: "ALL",
    badge: null,
    cover: P.fatherChild,
    gallery: [P.fatherKiss, P.familySitting, P.boardGame],
  },
  {
    fromSlugs: ["ban-lat-tri-an-doi-tac"],
    slug: "cuoi-tuan-ben-nhau",
    productLine: "DESK_FLIP",
    name: "Cuối Tuần Bên Nhau",
    description:
      "Những buổi tối chơi cờ, xem phim, nấu ăn cùng nhau. Lịch bàn lật nhắc cả nhà dành một ngày cuối tuần mỗi tháng chỉ để ở bên nhau.",
    style: "MINIMALIST",
    season: "ALL",
    badge: null,
    cover: P.boardGame,
    gallery: [P.familyDinnerAlt, P.motherKidsTablet, P.grandparentsPark],
  },
  {
    fromSlugs: ["ban-lat-quan-nhau-len-den"],
    slug: "bua-com-nha-minh",
    productLine: "DESK_FLIP",
    name: "Bữa Cơm Nhà Mình",
    description:
      "Mâm cơm tối, nồi canh mẹ nấu, tiếng cười quanh bàn ăn. Mỗi tháng một bữa cơm đáng nhớ, quét vào nghe lại tiếng cả nhà gọi nhau vào ăn.",
    style: "FOOD",
    season: "ALL",
    badge: null,
    cover: P.tetTable,
    gallery: [P.familyDinner, P.familyDinnerAlt, P.tetDoorway],
  },
  {
    fromSlugs: ["bloc-sieu-dai-truyen-thong"],
    slug: "bloc-tet-sum-vay",
    productLine: "BLOC",
    name: "Bloc Tết Sum Vầy",
    description:
      "Lịch bloc xé ngày cho cả nhà, mặt bìa là tấm ảnh gia đình chụp dịp Tết. Mỗi tháng quét tờ đầu tháng để xem ngày kỷ niệm và lời chúc của ông bà.",
    style: "LUNAR",
    season: "SPRING",
    badge: "Truyền thống",
    cover: P.redAoDaiFamily,
    gallery: [P.tetDoorway, P.templeGate, P.pinkAoDaiFamily],
  },
  {
    fromSlugs: ["bloc-dai-danh-ngon"],
    slug: "bloc-loi-me-dan",
    productLine: "BLOC",
    name: "Bloc Lời Mẹ Dặn",
    description:
      "Mỗi ngày xé một tờ là đọc một câu mẹ dặn. Bìa bloc là ảnh mẹ ôm con, quét vào nghe giọng mẹ nhắc mặc ấm, ăn đủ bữa.",
    style: "MINIMALIST",
    season: "ALL",
    badge: null,
    cover: P.motherBabyYellow,
    gallery: [P.motherBabyTraditional, P.motherBabyClose, P.motherToddlerBamboo],
  },
  {
    fromSlugs: ["bloc-trung-thu-phap"],
    slug: "bloc-tuoi-tho-cua-con",
    productLine: "BLOC",
    name: "Bloc Tuổi Thơ Của Con",
    description:
      "Ba trăm sáu mươi lăm ngày con lớn. Bìa bloc là ảnh con chạy nhảy ngoài đồng, mỗi tháng gắn một đoạn video con tập nói, tập đi.",
    style: "KIDS",
    season: "ALL",
    badge: null,
    cover: P.motherSonField,
    gallery: [P.motherPiggyback, P.motherLiftChild, P.babyLifted],
  },
  {
    fromSlugs: ["bloc-mini-de-ban"],
    slug: "bloc-mini-cap-doi",
    productLine: "BLOC",
    name: "Bloc Mini Cặp Đôi",
    description:
      "Bloc nhỏ xinh để trên bàn làm việc của người thương. Ảnh hai đứa cùng thú cưng, mỗi ngày xé một tờ là đếm thêm một ngày bên nhau.",
    style: "WEDDING",
    season: "ALL",
    badge: "Giá tốt",
    cover: P.coupleCorgi,
    gallery: [P.coupleLotus, P.coupleHanoi, P.weddingRings],
  },
  {
    fromSlugs: ["bloc-cuc-dai-chuc-tho"],
    slug: "bloc-mung-tho-ong-ba",
    productLine: "BLOC",
    name: "Bloc Mừng Thọ Ông Bà",
    description:
      "Quà mừng thọ của con cháu: bìa bloc là ảnh cả họ chụp trong ngày mừng thọ, quét vào xem video từng người chúc ông bà sống lâu trăm tuổi.",
    style: "LUNAR",
    season: "ALL",
    badge: "Truyền thống",
    cover: P.longevityParty,
    gallery: [P.grandparentsPark, P.threeGenerations, P.tetDoorway],
  },
  {
    fromSlugs: ["bloc-sieu-dai-phong-thuy"],
    slug: "bloc-nha-minh-binh-an",
    productLine: "BLOC",
    name: "Bloc Nhà Mình Bình An",
    description:
      "Lịch bloc treo phòng khách cho một năm bình an. Ảnh cả nhà trước cổng đình ngày đầu năm, kèm ngày giỗ và ngày lễ quan trọng của gia đình.",
    style: "LUNAR",
    season: "ALL",
    badge: "Bán chạy",
    cover: P.templeGate,
    gallery: [P.templeWalk, P.redAoDaiFamily, P.hoiAnBridge],
  },
  {
    fromSlugs: ["poster-treo-tuong"],
    slug: "poster-chan-dung-gia-dinh",
    productLine: "WALL_POSTER",
    name: "Poster Chân Dung Gia Đình",
    description:
      "Một tấm ảnh gia đình khổ lớn treo giữa phòng khách, bên dưới là lịch cả năm. Quét tấm ảnh để xem video cả nhà chào năm mới.",
    style: "MINIMALIST",
    season: "ALL",
    badge: null,
    cover: P.familyHouse,
    gallery: [P.familyHouseAlt, P.pinkAoDaiFamily, P.familySitting],
  },
  {
    fromSlugs: ["poster-gia-dinh"],
    slug: "poster-ngoi-nha-hanh-phuc",
    productLine: "WALL_POSTER",
    name: "Poster Ngôi Nhà Hạnh Phúc",
    description:
      "Ảnh tràn nền cả nhà ngồi bên nhau, chữ tháng in nổi phía dưới. Hợp treo phòng khách hoặc làm quà tân gia cho gia đình trẻ.",
    style: "MINIMALIST",
    season: "ALL",
    badge: null,
    cover: P.familySitting,
    gallery: [P.boardGame, P.motherKidsTablet, P.fatherKiss],
  },
  {
    fromSlugs: ["poster-ban-do-viet-nam"],
    slug: "poster-di-dau-cung-co-nhau",
    productLine: "WALL_POSTER",
    name: "Poster Đi Đâu Cũng Có Nhau",
    description:
      "Poster kỷ niệm những nơi cả nhà đã cùng đi. Mỗi tháng một điểm đến, quét ảnh để xem lại đoạn phim chuyến đi đó.",
    style: "TRAVEL",
    season: "ALL",
    badge: null,
    cover: P.templeWalk,
    gallery: [P.hoiAnBridge, P.beachFamily, P.coupleHanoi],
  },
  {
    fromSlugs: ["poster-tam-dao-may-phu"],
    slug: "poster-ngay-cuoi-cua-chung-minh",
    productLine: "WALL_POSTER",
    name: "Poster Ngày Cưới Của Chúng Mình",
    description:
      "Ảnh cưới in khung tròn giữa poster, quanh là mười hai tháng năm đầu làm vợ chồng. Quét để xem lại video ngày cưới và lời chúc của hai họ.",
    style: "WEDDING",
    season: "ALL",
    badge: null,
    cover: P.weddingBalloons,
    gallery: [P.weddingRings, P.weddingBouquet, P.coupleLotus],
  },
  {
    fromSlugs: ["poster-ha-giang-cao-nguyen-da"],
    slug: "poster-thang-nam-ben-con",
    productLine: "WALL_POSTER",
    name: "Poster Tháng Năm Bên Con",
    description:
      "Hai ảnh ghép mẹ và con cho mỗi tháng, treo trong phòng ngủ của bé. Quét vào nghe mẹ hát ru và xem con lớn lên từng chút.",
    style: "KIDS",
    season: "ALL",
    badge: null,
    cover: P.motherLiftChild,
    gallery: [P.motherPiggyback, P.sonKissMother, P.motherSonField],
  },
  {
    fromSlugs: ["poster-showroom-noi-that"],
    slug: "poster-chan-dung-cua-toi",
    productLine: "WALL_POSTER",
    name: "Poster Chân Dung Của Tôi",
    description:
      "Poster cá nhân cho góc phòng của riêng bạn: chân dung đẹp nhất năm, kèm những ngày quan trọng như sinh nhật, ngày tốt nghiệp, ngày đi làm đầu tiên.",
    style: "MINIMALIST",
    season: "ALL",
    badge: null,
    cover: P.stripedPortrait,
    gallery: [P.shortHairPortrait, P.smilePortrait, P.womanPortrait],
  },
  {
    fromSlugs: ["mini-de-ban-cap-doi"],
    slug: "mini-1000-ngay-yeu",
    productLine: "MINI_STAND",
    name: "Mini 1000 Ngày Yêu",
    description:
      "Bốn ảnh ô vuông mỗi tháng cho hai người yêu nhau. Đánh dấu ngày quen, ngày tỏ tình, ngày cưới, quét vào mở lời nhắn bí mật đúng ngày kỷ niệm.",
    style: "WEDDING",
    season: "ALL",
    badge: "Cặp đôi",
    cover: P.coupleLotus,
    gallery: [P.coupleHanoi, P.coupleCorgi, P.weddingRings],
  },
  {
    fromSlugs: ["mini-de-ban-hoa-kho"],
    slug: "mini-me-va-be",
    productLine: "MINI_STAND",
    name: "Mini Mẹ Và Bé",
    description:
      "Lịch mini đặt đầu giường cho mẹ bỉm sữa: ảnh hai mẹ con mỗi tháng, ghi lại ngày bé mọc răng, ngày bé biết đi, quét vào xem video bé cười.",
    style: "KIDS",
    season: "ALL",
    badge: null,
    cover: P.motherBabyPink,
    gallery: [P.motherBabyClose, P.motherBabyTraditional, P.babyCloseUp],
  },
  {
    fromSlugs: ["mini-de-ban-du-lich"],
    slug: "mini-hen-ho-ha-noi",
    productLine: "MINI_STAND",
    name: "Mini Hẹn Hò Hà Nội",
    description:
      "Những buổi hẹn hò của hai đứa gói gọn trong khung ảnh tròn. Mỗi tháng một góc phố, một quán quen, quét lên là đoạn video hôm đó.",
    style: "WEDDING",
    season: "ALL",
    badge: null,
    cover: P.coupleHanoi,
    gallery: [P.coupleLotus, P.coupleCorgi, P.weddingBouquet],
  },
  {
    fromSlugs: ["mini-vuong-instagram"],
    slug: "mini-goc-rieng-cua-toi",
    productLine: "MINI_STAND",
    name: "Mini Góc Riêng Của Tôi",
    description:
      "Lịch vuông nhỏ cho bàn làm việc của riêng bạn: ảnh tự chụp đẹp nhất mỗi tháng, mục tiêu cá nhân và những ngày muốn tự thưởng cho mình.",
    style: "FILM",
    season: "ALL",
    badge: null,
    cover: P.hoodiePortrait,
    gallery: [P.curlyPortrait, P.shortHairPortrait, P.smilePortrait],
  },
  {
    fromSlugs: ["mini-be-day-thang"],
    slug: "mini-day-thang-be-yeu",
    productLine: "MINI_STAND",
    name: "Mini Đầy Tháng Bé Yêu",
    description:
      "Quà đầy tháng cho bé và bố mẹ: mười hai ảnh bé qua từng tháng tuổi, kèm cân nặng, chiều cao và đoạn ghi âm tiếng bé bi bô.",
    style: "KIDS",
    season: "ALL",
    badge: "Quà đầy tháng",
    cover: P.babyCloseUp,
    gallery: [P.babyLifted, P.motherBabyPink, P.motherBabyClose],
  },
  {
    fromSlugs: ["mini-anh-chi-em-nha-minh"],
    slug: "mini-anh-chi-em-nha-minh",
    productLine: "MINI_STAND",
    name: "Mini Anh Chị Em Nhà Mình",
    description:
      "Lịch mini cho anh chị em trong nhà: ảnh chụp chung áo dài, những lần cãi nhau rồi làm lành, quét vào xem video cả đám trêu nhau.",
    style: "KIDS",
    season: "ALL",
    badge: null,
    cover: P.sistersAoDai,
    gallery: [P.motherDaughterPink, P.pinkAoDaiFamily, P.familyHouseAlt],
  },
];

export function catalogPhotoUrl(ref: PhotoRef, width: number, height: number) {
  if (ref.source === "pexels") {
    return (
      "https://images.pexels.com/photos/" +
      ref.id +
      "/pexels-photo-" +
      ref.id +
      ".jpeg?auto=compress&cs=tinysrgb&fit=crop&w=" +
      width +
      "&h=" +
      height
    );
  }
  return "https://images.unsplash.com/" + ref.id + "?w=" + width + "&h=" + height + "&fit=crop&crop=faces,entropy&q=80";
}

export function resolveRenamedSlug(slug: string) {
  const entry = FAMILY_CATALOG.find((item) => item.fromSlugs.includes(slug));
  return entry && entry.slug !== slug ? entry.slug : null;
}

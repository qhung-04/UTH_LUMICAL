import { CATALOG_PHOTOS, catalogPhotoUrl } from "../src/lib/family-catalog";

export type SeoPost = {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  category: string;
  coverUrl: string;
  publishedAt: string;
  content: string;
};

const cover = (photo: (typeof CATALOG_PHOTOS)[keyof typeof CATALOG_PHOTOS]) => catalogPhotoUrl(photo, 1200, 750);

export const SEO_POSTS: SeoPost[] = [
  {
    slug: "lich-ar-la-gi",
    title: "Lịch AR là gì? Lịch để bàn quét ra video hoạt động thế nào",
    seoTitle: "Lịch AR là gì? Lịch để bàn quét ra video hoạt động ra sao",
    seoDescription:
      "Lịch AR là lịch để bàn in ảnh thật, quét bằng điện thoại để xem video, nghe âm thanh và mở ngày kỷ niệm ngay trên tờ giấy. Tìm hiểu cách hoạt động và cách làm.",
    excerpt:
      "Lịch AR giữ nguyên tờ lịch giấy quen thuộc nhưng gắn thêm video, âm thanh và ngày kỷ niệm. Chỉ cần hướng điện thoại vào tấm ảnh in là mọi thứ hiện lên.",
    category: "Hướng dẫn AR",
    coverUrl: cover(CATALOG_PHOTOS.pinkAoDaiFamily),
    publishedAt: "2026-09-05T08:00:00+07:00",
    content: `AR là viết tắt của thực tế tăng cường, công nghệ đặt nội dung số chồng lên hình ảnh thật mà camera điện thoại đang nhìn thấy. Lịch AR áp dụng đúng ý tưởng đó cho một cuốn lịch để bàn: tờ giấy vẫn là lịch thật, còn lớp video và âm thanh nằm trong điện thoại.

## Lịch AR khác lịch để bàn thường ở đâu

Một cuốn lịch để bàn in ảnh thông thường chỉ có hình và ngày tháng. Lịch AR giữ nguyên phần in đó, nhưng mỗi tấm ảnh trở thành một điểm kích hoạt. Khi quét, tấm ảnh tĩnh chuyển thành đoạn phim bạn đã gắn sẵn cho tháng đó.

- Phần in: 12 tờ lịch có ảnh của bạn, ngày dương, số âm lịch nhỏ dưới mỗi ngày, can chi và ngày lễ Việt Nam.
- Phần số: video kỷ niệm, bản nhạc hoặc đoạn ghi âm, ngày kỷ niệm có ảnh và nhật ký ngắn.
- Phần kết nối: ứng dụng Artivive trên điện thoại nhận ra tấm ảnh in và phát đúng nội dung.

## Cách một bộ lịch AR hoạt động

Bạn thiết kế bộ lịch trên web: chọn dòng lịch, đặt tên, tải ảnh in và video cho từng tháng. Hệ thống ghép ảnh với lưới lịch có âm lịch rồi xuất file in 300 DPI. Video và âm thanh được lưu lại để gắn với từng tấm ảnh.

Người nhận chỉ cần tải ứng dụng Artivive miễn phí, mở ứng dụng và hướng camera vào tấm ảnh trên tờ lịch. Ảnh in đứng yên trên giấy, còn trên màn hình điện thoại là thước phim đang chạy khớp với khung ảnh.

## Những gì có thể gắn vào một tờ lịch

- Video 15 đến 60 giây cho mỗi tháng, ví dụ buổi sinh nhật, chuyến đi chơi hay ngày con tập đi.
- Âm thanh: nếu video đã có tiếng thì giữ nguyên, nếu không có thể gắn link Spotify hoặc tự ghi âm lời nhắn.
- Ngày kỷ niệm: đánh dấu ngày, thêm ảnh, nhật ký ngắn và đoạn ghi âm tối đa 30 giây.
- Khóa ngày xem: đặt ngày hẹn, trước ngày đó người quét chỉ thấy ổ khóa và lời hẹn mở bí mật.

Mỗi tờ tháng còn có một mã QR nhỏ ở góc. Quét mã này sẽ mở trang ngày kỷ niệm của đúng tháng đó. Bìa trước có mã rút quẻ Tarot mỗi ngày, bìa sau là lưới 12 ảnh kèm video recap cả năm.

## Lịch AR hợp làm quà cho ai

Lịch AR hợp với những món quà cần giữ cảm xúc lâu dài: tặng bố mẹ ảnh cả nhà kèm lời chúc của con cháu, tặng người yêu những lần hẹn hò, làm quà đầy tháng ghi lại 12 tháng đầu đời của bé, hay quà Tết cho cả gia đình. Món quà nằm trên bàn suốt một năm, mỗi tháng lật sang là một kỷ niệm mới.

## Sau khi in có đổi được video không

Có. Mỗi bộ lịch có trang cập nhật nội dung từ xa bảo vệ bằng mã PIN. Bạn thay video, ghi âm hoặc link nhạc mà không phải in lại lịch, lần quét tiếp theo sẽ thấy nội dung mới.

Nếu muốn thử, hãy chọn một mẫu trong danh mục sản phẩm, dựng thử 12 tháng và xem bản xem trước 3D hoàn toàn miễn phí trước khi quyết định đặt in.`,
  },
  {
    slug: "cach-quet-lich-ar-bang-artivive",
    title: "Cách quét lịch AR bằng ứng dụng Artivive trên điện thoại",
    seoTitle: "Cách quét lịch AR bằng Artivive trên iPhone và Android",
    seoDescription:
      "Hướng dẫn từng bước tải Artivive, quét ảnh trên lịch AR để xem video, kèm mẹo ánh sáng, khoảng cách và cách xử lý khi video chưa hiện.",
    excerpt:
      "Ba bước để xem video trên lịch AR: tải Artivive, hướng camera vào ảnh in, giữ yên một giây. Bài viết kèm mẹo khi quét không lên.",
    category: "Hướng dẫn AR",
    coverUrl: cover(CATALOG_PHOTOS.motherKidsTablet),
    publishedAt: "2026-09-06T08:00:00+07:00",
    content: `Lịch AR của LumiCal dùng ứng dụng Artivive để nhận diện ảnh in và phát video. Ứng dụng miễn phí, chạy trên cả iPhone lẫn điện thoại Android, cài một lần là dùng được cho mọi tờ lịch.

## Bước 1: Tải ứng dụng Artivive

- iPhone: mở App Store, tìm "Artivive" và tải về.
- Android: mở Google Play, tìm "Artivive" và cài đặt.

Lần đầu mở ứng dụng, hãy cho phép quyền truy cập camera. Không cần tạo tài khoản để xem nội dung.

## Bước 2: Hướng camera vào tấm ảnh in

Mở Artivive, đưa điện thoại thẳng về phía tấm ảnh trên tờ lịch sao cho cả tấm ảnh nằm gọn trong khung hình. Khoảng cách phù hợp là 20 đến 30 cm. Quét tấm ảnh, không cần quét cả tờ lịch hay mã QR.

## Bước 3: Giữ yên và xem video

Giữ điện thoại yên khoảng một giây. Khi ứng dụng nhận ra tấm ảnh, video kỷ niệm của tháng đó sẽ chạy khớp lên khung ảnh, kèm âm thanh nếu có. Di chuyển điện thoại chậm, video vẫn bám theo tấm ảnh.

## Mẹo để quét nhanh và ổn định

- Quét ở nơi đủ sáng, tránh đèn chiếu thẳng tạo vệt lóa trên mặt giấy.
- Đặt tờ lịch phẳng, không để cong mép hay bị che một phần ảnh.
- Lau camera nếu hình bị mờ.
- Bật âm lượng điện thoại và tắt chế độ im lặng để nghe tiếng.

Thẻ lịch LumiCal được cán màng mờ hai mặt chính vì lý do này. Màng bóng phản chiếu ánh đèn khiến camera mất các điểm đặc trưng và nhận diện chậm.

## Khi video chưa hiện thì làm gì

- Kiểm tra kết nối mạng: video được tải từ máy chủ nên cần Wi-Fi hoặc 4G.
- Đổi góc chiếu sáng hoặc đứng gần cửa sổ.
- Lùi ra một chút để cả tấm ảnh nằm trong khung.
- Nếu vẫn không được, liên hệ LumiCal qua hotline hoặc email để được kiểm tra nội dung của bộ lịch.

## Mã QR nhỏ ở góc tờ lịch dùng để làm gì

Ngoài quét ảnh bằng Artivive, mỗi tờ tháng có một mã QR nhỏ. Mở camera điện thoại quét mã này sẽ vào trang ngày kỷ niệm của tháng đó: ảnh, nhật ký và đoạn ghi âm bạn đã cài. Nếu ngày kỷ niệm đang khóa, trang sẽ hiện ổ khóa và ngày hẹn mở.

Chưa có bộ lịch để quét? Bạn có thể chọn mẫu trong danh mục sản phẩm và dựng thử miễn phí ngay trên web.`,
  },
  {
    slug: "qua-tang-bo-me-co-video-ky-niem",
    title: "Quà tặng bố mẹ ý nghĩa: lịch để bàn in ảnh có video kỷ niệm",
    seoTitle: "Quà tặng bố mẹ ý nghĩa: lịch để bàn in ảnh có video",
    seoDescription:
      "Gợi ý món quà tặng bố mẹ giữ được cả hình ảnh lẫn giọng nói con cháu: lịch để bàn in ảnh gia đình, quét ra video và lời nhắn. Cách chuẩn bị ảnh, video và ngày kỷ niệm.",
    excerpt:
      "Bố mẹ thường không cần thêm đồ dùng, thứ họ muốn là thấy con cháu mỗi ngày. Một cuốn lịch in ảnh gia đình có video và lời nhắn làm được điều đó.",
    category: "Mẹo tặng quà",
    coverUrl: cover(CATALOG_PHOTOS.grandparentsPark),
    publishedAt: "2026-09-07T08:00:00+07:00",
    content: `Chọn quà cho bố mẹ luôn khó vì bố mẹ hiếm khi thiếu đồ dùng. Điều nhiều người lớn tuổi mong nhất là được thấy con cháu, nghe giọng con cháu, nhất là khi con đi làm xa. Một cuốn lịch để bàn in ảnh gia đình có video kỷ niệm đặt ngay cạnh bàn uống trà sẽ nhắc bố mẹ điều đó mỗi ngày.

## Vì sao lịch để bàn có video hợp với bố mẹ

- Dễ dùng: tờ lịch vẫn là lịch giấy quen thuộc, có âm lịch, ngày lễ và ngày giỗ.
- Luôn trong tầm mắt: lịch đặt trên bàn cả năm, không nằm quên trong tủ.
- Có giọng nói: mỗi tháng có thể gắn một đoạn video hoặc lời nhắn ghi âm của con cháu.
- Đổi được sau khi in: con cái cập nhật video mới bằng mã PIN mà không phải in lại.

## Chuẩn bị ảnh cho 12 tháng

Hãy chọn 12 tấm ảnh kể thành một câu chuyện: ảnh cưới của bố mẹ, ảnh cả nhà ngày Tết, ảnh các cháu mới sinh, chuyến về quê gần nhất. Ảnh nên có kích thước tối thiểu 1500 x 2000 px để in sắc nét. Studio thiết kế sẽ báo ngay nếu ảnh quá nhỏ.

## Gợi ý video và lời nhắn cho từng tháng

- Tháng có sinh nhật bố hoặc mẹ: video cả nhà hát chúc mừng.
- Tháng có ngày cưới của bố mẹ: đoạn ghi âm các con kể lại kỷ niệm.
- Tháng Tết: video bữa cơm tất niên năm trước.
- Những tháng còn lại: vài câu hỏi thăm, nhắc bố mẹ giữ sức khỏe.

Nếu video đã có tiếng thì giữ nguyên. Nếu video không có tiếng, bạn có thể gắn bài hát bố mẹ thích qua Spotify hoặc tự ghi âm lời nhắn ngay trên trình duyệt.

## Đánh dấu ngày kỷ niệm và ngày giỗ

Trong tab Ngày kỷ niệm, bạn đánh dấu ngày cưới của bố mẹ, sinh nhật, ngày giỗ ông bà. Mỗi ngày có thể kèm ảnh, nhật ký ngắn và đoạn ghi âm tối đa 30 giây. Quét mã QR nhỏ ở góc tờ tháng đó là mở ra toàn bộ ngày đặc biệt trong tháng.

## Chọn dòng lịch nào để tặng bố mẹ

- Lịch thẻ đế gỗ (200.000đ): trang trọng, 12 thẻ rời dựng trên đế gỗ, hợp đặt bàn phòng khách.
- Lịch bàn lật lò xo (175.000đ): khổ ngang, lật từng tờ, có chỗ ghi chú lịch sinh hoạt.
- Lịch treo tường (160.000đ): ảnh gia đình khổ lớn, hợp treo phòng khách.

Mẫu "Bố Mẹ Là Nhà" và "Album Ba Thế Hệ" trong danh mục được thiết kế riêng cho món quà này. Bạn có thể dựng thử 12 tháng, xem bản 3D rồi mới quyết định đặt in.`,
  },
  {
    slug: "lam-lich-de-ban-in-anh-gia-dinh",
    title: "Cách làm lịch để bàn in ảnh gia đình đẹp: chọn ảnh, bố cục, giấy in",
    seoTitle: "Cách làm lịch để bàn in ảnh gia đình đẹp và sắc nét",
    seoDescription:
      "Hướng dẫn làm lịch để bàn in ảnh gia đình theo yêu cầu: chọn 12 tấm ảnh, bố cục thẻ, kích thước ảnh, giấy in 300 DPI và cách thêm video AR cho từng tháng.",
    excerpt:
      "Một cuốn lịch in ảnh gia đình đẹp phụ thuộc vào ba thứ: ảnh đủ nét, bố cục hợp ảnh và giấy in phù hợp. Bài viết đi qua từng bước chuẩn bị.",
    category: "Mẹo tặng quà",
    coverUrl: cover(CATALOG_PHOTOS.familyHouse),
    publishedAt: "2026-09-08T08:00:00+07:00",
    content: `Tự làm một cuốn lịch để bàn in ảnh gia đình không khó, nhưng để bản in đẹp như mong đợi thì cần chuẩn bị đúng từ đầu. Dưới đây là các bước LumiCal áp dụng cho mỗi bộ lịch.

## Bước 1: Chọn 12 tấm ảnh theo mạch câu chuyện

Thay vì chọn ngẫu nhiên, hãy xếp ảnh theo một mạch: theo mùa trong năm, theo các cột mốc của gia đình hoặc theo từng thành viên. Tháng Tết dùng ảnh áo dài, tháng hè dùng ảnh đi biển, tháng có sinh nhật dùng ảnh người được chúc.

## Bước 2: Kiểm tra kích thước và độ nét

- Kích thước khuyến nghị: tối thiểu 1500 x 2000 px cho mỗi ảnh.
- Tránh ảnh chụp lại màn hình hoặc ảnh đã gửi qua nhiều lần tin nhắn vì bị nén mất chi tiết.
- Ảnh có mặt người nên lấy nét vào mắt, tránh ngược sáng quá mạnh.

Studio thiết kế tự chấm điểm chất lượng ảnh khi tải lên và cảnh báo nếu ảnh nhỏ hơn mức khuyến nghị.

## Bước 3: Chọn bố cục phù hợp với ảnh

- Ảnh trên, lịch dưới: hợp ảnh chân dung và ảnh nhóm.
- Ảnh tràn nền: hợp ảnh phong cảnh có khoảng trống để đặt chữ.
- Bốn ảnh ô vuông hoặc dải phim ba ảnh: hợp khi mỗi tháng có nhiều khoảnh khắc.
- Ảnh kiểu Polaroid: hợp ảnh du lịch, mang cảm giác album cũ.

Bố cục chọn ở tab Kiểu lịch được áp dụng đồng bộ cho cả 12 tháng, nên bộ lịch luôn nhất quán.

## Bước 4: Lưới lịch có âm lịch và ngày lễ

Một cuốn lịch dùng trong gia đình Việt cần có âm lịch. Mỗi ngày dương trên lịch LumiCal có số âm lịch nhỏ bên dưới, can chi năm âm lịch, chủ nhật và ngày lễ tô đỏ, tên ngày lễ in ở chân tờ.

## Bước 5: Giấy in và gia công

- In 300 DPI hệ màu CMYK, có lề tràn 2 mm và vạch căn xén.
- Giấy bìa C300 hoặc giấy mỹ thuật 250 đến 300 gsm, đủ dày để thẻ đứng vững.
- Cán màng mờ hai mặt để chống phản chiếu đèn khi quét AR.

## Bước 6: Thêm video và ngày kỷ niệm

Đây là phần biến cuốn lịch in ảnh thành món quà có chiều sâu. Mỗi tháng gắn một video 15 đến 60 giây, đánh dấu ngày kỷ niệm kèm nhật ký và ghi âm. Người nhận quét ảnh bằng ứng dụng Artivive để xem.

## Bước 7: Xem trước 3D rồi đặt in

Trước khi thanh toán, bản xem trước 3D cho phép xoay lật đủ bìa trước, 12 tháng và bìa sau. Đặt từ 20 bộ giảm 8%, từ 50 bộ giảm 12%, thời gian giao 5 đến 7 ngày cho đơn lẻ.`,
  },
  {
    slug: "lich-day-thang-cho-be",
    title: "Lịch đầy tháng cho bé: lưu 12 tháng đầu đời bằng ảnh và video",
    seoTitle: "Lịch đầy tháng cho bé: quà ý nghĩa lưu 12 tháng đầu đời",
    seoDescription:
      "Gợi ý làm lịch đầy tháng cho bé in ảnh từng tháng tuổi, gắn video bé cười, ghi âm tiếng bi bô và đánh dấu cột mốc lẫy, bò, mọc răng, biết đi.",
    excerpt:
      "Năm đầu đời của bé trôi qua rất nhanh. Một cuốn lịch mini in ảnh từng tháng tuổi kèm video giúp cả nhà xem lại mọi cột mốc.",
    category: "Mẹo tặng quà",
    coverUrl: cover(CATALOG_PHOTOS.babyCloseUp),
    publishedAt: "2026-09-09T08:00:00+07:00",
    content: `Bố mẹ nào cũng chụp hàng nghìn tấm ảnh con trong năm đầu đời, nhưng phần lớn nằm yên trong điện thoại. Lịch đầy tháng cho bé gom những khoảnh khắc đẹp nhất thành 12 tờ lịch, mỗi tháng tuổi một tờ, kèm video để xem lại bất cứ lúc nào.

## Ý tưởng cho từng tháng tuổi

- Tháng 1: ảnh bé sơ sinh, video đầy tháng có ông bà.
- Tháng 2 đến 3: bé bắt đầu cười, biết lẫy.
- Tháng 4 đến 6: tập ngồi, ăn dặm lần đầu.
- Tháng 7 đến 9: bò, mọc chiếc răng đầu tiên.
- Tháng 10 đến 12: tập đứng, những bước đi đầu tiên, thôi nôi.

Nếu làm lịch làm quà đầy tháng khi bé mới sinh, bạn có thể dùng ảnh gia đình và cập nhật video từng tháng sau khi in bằng trang quản lý mã PIN.

## Ghi lại tiếng bé bằng đoạn ghi âm

Tiếng bi bô đầu tiên, tiếng cười khanh khách là thứ khó giữ lại nhất. Trong Studio, mỗi tháng có thể ghi âm trực tiếp trên trình duyệt. Với ngày kỷ niệm, đoạn ghi âm tối đa 30 giây rất vừa cho một câu gọi "mẹ" đầu tiên.

## Đánh dấu cột mốc bằng ngày kỷ niệm

Ở tab Ngày kỷ niệm, đánh dấu ngày bé mọc răng, ngày biết bò, ngày biết đi. Mỗi ngày kèm ảnh, vài dòng nhật ký về cân nặng, chiều cao hay câu chuyện hôm đó. Quét mã QR nhỏ ở góc tờ tháng để mở toàn bộ cột mốc của tháng.

## Chọn dòng lịch cho bé

- Lịch mini để bàn (120.000đ): nhỏ gọn, đặt đầu giường hoặc bàn thay đồ. Mẫu "Mini Đầy Tháng Bé Yêu" và "Mini Mẹ Và Bé" dành riêng cho chủ đề này.
- Lịch thẻ đế gỗ (200.000đ): trang trọng hơn, hợp làm quà biếu ông bà. Mẫu "Nhật Ký Của Con" dùng bố cục ảnh lớn.
- Lịch treo tường (160.000đ): mẫu "Poster Tháng Năm Bên Con" treo phòng ngủ của bé.

## Lưu ý về ảnh của bé

Ảnh bé thường chụp trong nhà thiếu sáng, nên chọn ảnh chụp gần cửa sổ để bản in rõ nét. Tránh ảnh có đèn flash làm da bé bị trắng bệch. Video nên quay dọc tỉ lệ 9:16 hoặc 3:4 để khớp khung ảnh khi quét.

Nội dung ảnh, video và ghi âm của bé chỉ dùng để sản xuất bộ lịch và không chia sẻ cho bên thứ ba. Bạn có thể yêu cầu gỡ nội dung số khi không còn nhu cầu sử dụng.`,
  },
  {
    slug: "qua-ky-niem-ngay-cuoi-doc-dao",
    title: "Quà kỷ niệm ngày cưới độc đáo: lịch 12 tháng có lời nhắn mở đúng ngày",
    seoTitle: "Quà kỷ niệm ngày cưới độc đáo: lịch có lời nhắn bí mật",
    seoDescription:
      "Ý tưởng quà kỷ niệm ngày cưới cho vợ hoặc chồng: lịch để bàn in ảnh cưới, mỗi tháng một video, lời nhắn bí mật chỉ mở đúng ngày kỷ niệm.",
    excerpt:
      "Thay vì một món quà dùng một lần, hãy tặng một năm kỷ niệm: 12 tờ lịch in ảnh hai người, lời nhắn khóa đến đúng ngày mới được mở.",
    category: "Mẹo tặng quà",
    coverUrl: cover(CATALOG_PHOTOS.weddingRings),
    publishedAt: "2026-09-10T08:00:00+07:00",
    content: `Quà kỷ niệm ngày cưới thường xoay quanh hoa, trang sức hay một bữa tối. Những món đó đẹp nhưng qua nhanh. Một cuốn lịch 12 tháng in ảnh của hai người, có lời nhắn chỉ mở đúng ngày kỷ niệm, giữ niềm vui kéo dài cả năm.

## Ý tưởng chính: lời nhắn khóa đến đúng ngày

Tính năng khóa ngày xem cho phép đặt ngày hẹn cho từng ngày kỷ niệm. Trước ngày đó, người quét chỉ thấy ổ khóa và dòng chữ hẹn ngày mở. Đúng ngày, ảnh, nhật ký và đoạn ghi âm mới hiện ra. Người nhận sẽ có lý do để chờ đợi.

## Gợi ý 12 tháng cho một năm kỷ niệm

- Tháng quen nhau: ảnh lần hẹn hò đầu, đoạn ghi âm kể lại hôm đó.
- Tháng tỏ tình hoặc cầu hôn: video khoảnh khắc được nói lời đồng ý.
- Tháng cưới: video ngày cưới, lời chúc của hai bên gia đình.
- Tháng sinh nhật mỗi người: lời nhắn riêng khóa đến đúng ngày.
- Các tháng còn lại: những chuyến đi, những bữa cơm bình thường nhưng đáng nhớ.

## Chuẩn bị nội dung

Ảnh cưới thường có độ phân giải cao, rất hợp để in. Video nên cắt ngắn 15 đến 60 giây, quay dọc hoặc tỉ lệ 3:4. Nếu video đã có nhạc thì giữ nguyên; nếu không, gắn bài hát kỷ niệm của hai người qua link Spotify, hệ thống sẽ kiểm tra link có hợp lệ.

## Chọn mẫu và dòng lịch

- "Mini 1000 Ngày Yêu" (lịch mini để bàn, 120.000đ): bốn ảnh ô vuông mỗi tháng, hợp đặt bàn làm việc.
- "Mini Hẹn Hò Hà Nội" (lịch mini để bàn): khung ảnh tròn cho những buổi hẹn hò.
- "Poster Ngày Cưới Của Chúng Mình" (lịch treo tường, 160.000đ): ảnh cưới khung tròn treo phòng ngủ.
- "Bloc Mini Cặp Đôi" (lịch bloc, 165.000đ): mỗi ngày xé một tờ, đếm thêm một ngày bên nhau.

## Bìa trước và bìa sau

Bìa trước in tên bộ lịch và năm, kèm mã QR rút quẻ Tarot mỗi ngày, một trò nhỏ để hai người mở đầu ngày mới. Bìa sau là lưới 12 ảnh của cả năm, quét mã để xem video recap tổng hợp.

## Gửi quà trước khi lịch đến tay

Sau khi thanh toán, bạn có thể gửi trước đường link AR cho người nhận để họ mở nội dung trên điện thoại trong lúc chờ lịch giấy được giao. Thời gian giao đơn lẻ từ 5 đến 7 ngày, nên đặt sớm trước ngày kỷ niệm ít nhất một tuần.`,
  },
  {
    slug: "lich-de-ban-co-video-so-sanh-5-dong-lich",
    title: "Lịch để bàn có video: so sánh 5 dòng lịch và cách chọn",
    seoTitle: "Lịch để bàn có video: so sánh 5 dòng lịch LumiCal và giá",
    seoDescription:
      "So sánh lịch thẻ đế gỗ, lịch bàn lật lò xo, lịch bloc, lịch treo tường và lịch mini để bàn có video AR: kích thước, giá, bố cục và nên chọn loại nào.",
    excerpt:
      "Cùng có video AR, nhưng mỗi dòng lịch hợp một nhu cầu khác nhau. Bảng so sánh giá, cách dùng và đối tượng phù hợp của 5 dòng lịch.",
    category: "Xu hướng lịch",
    coverUrl: cover(CATALOG_PHOTOS.boardGame),
    publishedAt: "2026-09-11T08:00:00+07:00",
    content: `Mọi dòng lịch của LumiCal đều in ảnh của bạn, có âm lịch và gắn được video, âm thanh, ngày kỷ niệm quét bằng ứng dụng Artivive. Điểm khác nhau nằm ở hình dáng, vị trí đặt và cảm giác khi dùng.

## 1. Lịch thẻ đế gỗ: 200.000đ

12 thẻ rời in hai mặt dựng trên đế gỗ xẻ rãnh. Đây là dòng trang trọng nhất, hợp làm quà biếu bố mẹ, ông bà hoặc quà Tết.

- Đế gỗ sồi tự nhiên, gỗ thông (bớt 10.000đ), gỗ óc chó (thêm 40.000đ) hoặc không kèm đế (bớt 30.000đ).
- Hợp các mẫu "Tết Sum Vầy Nhà Mình", "Gia Đình Áo Dài", "Album Ba Thế Hệ".

## 2. Lịch bàn lật lò xo: 175.000đ

Các tờ đóng gáy lò xo trên chân bìa cứng hình chữ A, khổ ngang. Có bố cục kèm cột ghi chú để cả nhà viết lịch sinh hoạt.

- Hợp đặt bàn làm việc hoặc bàn học.
- Hợp các mẫu "Bố Mẹ Là Nhà", "Nhật Ký Gia Đình", "Hành Trình Cả Nhà".

## 3. Lịch bloc xé ngày: 165.000đ

Khối giấy dày gắn trên tấm bìa, mỗi ngày xé một tờ. Mặt bìa là ảnh gia đình, mỗi tháng quét tờ đầu tháng để xem ngày kỷ niệm.

- Hợp treo phòng khách, gia đình quen dùng lịch bloc truyền thống.
- Hợp các mẫu "Bloc Tết Sum Vầy", "Bloc Mừng Thọ Ông Bà".

## 4. Lịch treo tường: 160.000đ

Một tờ khổ lớn treo bằng thanh nẹp và dây, ảnh gia đình là điểm nhấn của căn phòng.

- Hợp phòng khách, phòng ngủ, quà tân gia.
- Hợp các mẫu "Poster Chân Dung Gia Đình", "Poster Ngày Cưới Của Chúng Mình".

## 5. Lịch mini để bàn: 120.000đ

Khổ nhỏ có chân chống gấp phía sau, giá dễ chịu nhất.

- Hợp quà cặp đôi, quà đầy tháng, lịch cá nhân cho bàn làm việc.
- Hợp các mẫu "Mini 1000 Ngày Yêu", "Mini Đầy Tháng Bé Yêu", "Mini Góc Riêng Của Tôi".

## Nên chọn loại nào

- Tặng bố mẹ, ông bà: lịch thẻ đế gỗ hoặc lịch bloc.
- Dùng cho cả nhà ghi chú: lịch bàn lật lò xo.
- Trang trí không gian: lịch treo tường.
- Quà nhỏ, tặng người yêu, tặng bé: lịch mini để bàn.

## Giá đã gồm những gì

Giá mỗi bộ đã gồm in 12 tờ, phụ kiện của dòng lịch và toàn bộ lớp nội dung AR, chưa gồm 30.000đ phí vận chuyển. Đặt từ 20 bộ giảm 8%, từ 50 bộ giảm 12%. Thanh toán bằng mã VietQR tự điền đúng số tiền và mã đơn.`,
  },
  {
    slug: "qua-tet-2027-cho-gia-dinh",
    title: "Quà Tết 2027 cho gia đình: lịch để bàn in ảnh sum vầy",
    seoTitle: "Quà Tết 2027 cho gia đình: lịch để bàn in ảnh có video",
    seoDescription:
      "Gợi ý quà Tết Đinh Mùi 2027 ý nghĩa cho gia đình: lịch để bàn in ảnh cả nhà, có âm lịch, ngày lễ, video bữa cơm tất niên và lời chúc của con cháu.",
    excerpt:
      "Lịch là món quà Tết quen thuộc của người Việt. Năm nay, hãy biến cuốn lịch thành album ảnh gia đình biết kể chuyện bằng video.",
    category: "Xu hướng lịch",
    coverUrl: cover(CATALOG_PHOTOS.tetTable),
    publishedAt: "2026-09-12T08:00:00+07:00",
    content: `Tặng lịch dịp Tết là nét quen thuộc của nhiều gia đình Việt. Một cuốn lịch mới nằm trên bàn thờ, bàn nước hay tường phòng khách suốt cả năm. Với lịch để bàn in ảnh gia đình, món quà Tết Đinh Mùi 2027 không chỉ để xem ngày mà còn giữ lại khoảnh khắc sum vầy của cả nhà.

## Lịch Tết cần có những gì

- Âm lịch đầy đủ: số âm lịch dưới mỗi ngày, can chi năm, ngày mùng một và ngày rằm dễ nhìn.
- Ngày lễ Việt Nam tô đỏ, tên ngày lễ in ở chân tờ.
- Ảnh đẹp, tông màu ấm, hợp không khí ngày Tết.

Lịch LumiCal dựng theo thuật toán âm lịch nên các ngày âm, can chi và ngày lễ đều tính chính xác cho năm bạn chọn.

## Ý tưởng ảnh cho bộ lịch Tết

- Tháng Giêng: ảnh cả nhà mặc áo dài sáng mùng một.
- Tháng có Rằm tháng Giêng hoặc lễ chùa đầu năm: ảnh cả nhà đi lễ.
- Các tháng giữa năm: chuyến du lịch hè, ngày con nhập học.
- Tháng Chạp: ảnh bữa cơm tất niên, gói bánh chưng.

## Gắn video và lời chúc của con cháu

Mỗi tờ tháng có thể gắn một video: bữa cơm tất niên năm trước, lời chúc các cháu ở xa gửi về. Ông bà chỉ cần nhờ con cháu hướng điện thoại vào tấm ảnh bằng ứng dụng Artivive là thấy mọi người hiện lên.

Ngày giỗ, ngày mừng thọ, sinh nhật ông bà được đánh dấu trong tab Ngày kỷ niệm, kèm ảnh và ghi âm. Quét mã QR ở góc tờ tháng là mở ra.

## Mẫu lịch Tết theo chủ đề gia đình

- "Tết Sum Vầy Nhà Mình" (lịch thẻ đế gỗ): đỏ son ấm áp, hợp quà biếu Tết.
- "Gia Đình Áo Dài" (lịch thẻ đế gỗ): ảnh cả nhà mặc áo dài.
- "Bloc Tết Sum Vầy" và "Bloc Nhà Mình Bình An" (lịch bloc): cho gia đình quen xé lịch mỗi ngày.
- "Bữa Cơm Nhà Mình" (lịch bàn lật): chủ đề những bữa cơm chung.

## Đặt lịch Tết cho nhiều gia đình

Nếu muốn tặng cả họ hàng hoặc làm quà Tết cho nhân viên, đặt từ 20 bộ được giảm 8%, từ 50 bộ giảm 12%. Mỗi bộ vẫn có nội dung AR riêng. Đơn từ 20 bộ cần 10 đến 14 ngày sản xuất và giao hàng, nên đặt sớm trước Tết để kịp nhận.

## Đặt sớm để kịp Tết

Dịp cuối năm các xưởng in thường quá tải. Bạn có thể dựng thử bộ lịch ngay bây giờ, lưu bản nháp trong tài khoản, xem bản 3D và đặt in khi đã chọn đủ ảnh.`,
  },
];

/**
 * ============================================================================
 * DỮ LIỆU NỘI DUNG WEBSITE IJC START! - TÂN SINH VIÊN K47 (AJC)
 * Bạn có thể dễ dàng chỉnh sửa tiêu đề, nội dung hoặc thêm mục mới ngay tại đây!
 * ============================================================================
 */

const IJC_FOLDERS = [
  {
    id: 'trang-chu',
    cardTitle: 'TRANG CHỦ',
    sidebarTitle: 'TRANG CHỦ',
    themeClass: 'folder-theme-trang-chu',
    windowTheme: 'theme-trang-chu',
    iconSvg: `
      <svg viewBox="0 0 40 36" width="46" height="42" shape-rendering="crispEdges">
        <rect x="6" y="14" width="28" height="18" fill="#fff8eb" stroke="#5e3419" stroke-width="2"/>
        <rect x="14" y="8" width="12" height="24" fill="#fddf81" stroke="#5e3419" stroke-width="2"/>
        <rect x="17" y="4" width="6" height="4" fill="#cb0400"/>
        <rect x="17" y="12" width="6" height="5" fill="#088efd"/>
        <rect x="17" y="22" width="6" height="10" fill="#8a4b08"/>
        <rect x="9" y="18" width="3" height="4" fill="#088efd"/>
        <rect x="28" y="18" width="3" height="4" fill="#088efd"/>
      </svg>
    `,
    subtopics: [
      {
        id: 'gioi-thieu-chung',
        title: 'Giới thiệu IJC START!',
        badge: 'TRANG CHỦ • TỔNG QUAN',
        lead: 'Chào mừng Tân sinh viên K47 đến với Viện Báo chí - Truyền thông (IJC), Học viện Báo chí và Tuyên truyền (AJC) — nơi hành trình "Từ người lạ thành người nhà" chính thức bắt đầu!',
        cards: [
          {
            title: 'Cẩm nang số toàn diện',
            body: 'Tổng hợp đầy đủ thông tin từ thủ tục nhập học, chương trình đào tạo, cố vấn học tập đến đời sống câu lạc bộ tại AJC.'
          },
          {
            title: 'Đồng hành cùng K47',
            body: 'Đội ngũ Liên Chi đoàn - Liên Chi hội Viện Báo chí - Truyền thông luôn sẵn sàng hỗ trợ giải đáp mọi thắc mắc của tân sinh viên.'
          },
          {
            title: 'Bản đồ khu vực học tập',
            body: 'Tra cứu nhanh vị trí các giảng đường A1, B1, B2, Nhà hành chính, Thư viện và khu vực Ký túc xá trong khuôn viên 36 Xuân Thủy.'
          }
        ],
        callout: '💡 Mẹo sử dụng: Bạn có thể nhấn biểu tượng phóng to ở góc trên bên phải khung trắng để đọc toàn màn hình, hoặc dùng thanh tìm kiếm ở trang chủ để tra cứu nhanh!'
      },
      {
        id: 'tuyen-sinh',
        title: 'Đề án tuyển sinh K47',
        badge: 'NỔI BẬT • TUYỂN SINH',
        lead: 'Thông tin tổng quan về các chuyên ngành đào tạo, chỉ tiêu và tổ hợp xét tuyển của Viện Báo chí - Truyền thông khóa 47.',
        cards: [
          {
            title: 'Các chuyên ngành mũi nhọn',
            body: 'Báo in, Báo mạng điện tử, Báo phát thanh, Báo truyền hình, Ảnh báo chí, Quay phim truyền hình và Truyền thông đa phương tiện.'
          },
          {
            title: 'Chuẩn đầu ra & Kỹ năng',
            body: 'Kết hợp vững chắc giữa tư duy báo chí hiện đại, sản xuất nội dung đa nền tảng và đạo đức nghề nghiệp người làm báo.'
          }
        ],
        callout: '📌 Hồ sơ nhập học bản cứng và bản trực tuyến cần hoàn thiện đúng thời hạn theo giấy báo trúng tuyển của Học viện.'
      },
      {
        id: 'sinh-hoat-cong-dan',
        title: 'Lịch sinh hoạt công dân',
        badge: 'NỔI BẬT • KẾ HOẠCH ĐẦU KHÓA',
        lead: 'Tuần sinh hoạt công dân - sinh viên đầu khóa giúp K47 nắm vững quy chế đào tạo tín chỉ, nội quy học đường và quyền lợi sinh viên.',
        cards: [
          {
            title: 'Đợt 1: Quy chế & Học vụ',
            body: 'Phổ biến quy chế đào tạo đại học, cách đăng ký tín chỉ, tính điểm rèn luyện và hướng dẫn sử dụng cổng thông tin sinh viên.'
          },
          {
            title: 'Đợt 2: Định hướng nghề nghiệp',
            body: 'Gặp gỡ Ban lãnh đạo Viện Báo chí - Truyền thông, các giảng viên đầu ngành và cựu sinh viên tiêu biểu.'
          },
          {
            title: 'Kiểm tra thu hoạch cuối đợt',
            body: 'Sinh viên hoàn thành bài thu hoạch trực tuyến để được công nhận hoàn thành Tuần sinh hoạt công dân đầu khóa.'
          }
        ],
        callout: '⏰ Lưu ý: Sinh viên cần điểm danh đầy đủ các buổi học theo đúng lớp hành chính được phân công.'
      },
      {
        id: 'so-tay-lien-he',
        title: 'Kênh hỗ trợ & Liên hệ',
        badge: 'TRANG CHỦ • HỖ TRỢ',
        lead: 'Danh bạ các đơn vị chức năng và kênh truyền thông chính thức dành cho sinh viên Viện Báo chí - Truyền thông.',
        cards: [
          {
            title: 'Văn phòng Viện Báo chí - Truyền thông',
            body: 'Địa điểm: Tầng 3, Nhà hành chính A1, Học viện Báo chí và Tuyên truyền (36 Xuân Thủy, Cầu Giấy, Hà Nội).'
          },
          {
            title: 'Fanpage & Cộng đồng K47',
            body: 'Theo dõi Fanpage chính thức của Viện Báo chí - Truyền thông và Group Tân sinh viên K47 AJC để cập nhật thông báo mới nhất.'
          }
        ],
        callout: '📞 Khi gặp khó khăn về tài khoản học tập hoặc thủ tục hành chính, hãy liên hệ trực tiếp Cố vấn học tập của lớp.'
      }
    ]
  },

  {
    id: 'kham-pha',
    cardTitle: 'KHÁM PHÁ<br/>IJC',
    sidebarTitle: 'KHÁM PHÁ',
    themeClass: 'folder-theme-kham-pha',
    windowTheme: 'theme-kham-pha',
    iconSvg: `
      <div style="font-family: var(--font-pixel); font-size: 1.45rem; font-weight: 900; letter-spacing: 1px; filter: drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff);">
        <span style="color:#064acb;">I</span><span style="color:#064acb;">J</span><span style="color:#cb0400;">C</span>
      </div>
    `,
    subtopics: [
      {
        id: 'lich-su-vien',
        title: 'Lịch sử & Truyền thống',
        badge: 'KHÁM PHÁ IJC • TRUYỀN THỐNG',
        lead: 'Viện Báo chí - Truyền thông (tiền thân là Khoa Báo chí thành lập năm 1962) là cái nôi đào tạo báo chí - truyền thông hàng đầu cả nước.',
        cards: [
          {
            title: 'Hơn 60 năm xây dựng & phát triển',
            body: 'Đào tạo hàng vạn nhà báo, biên tập viên, phóng viên, nhà quản lý truyền thông đang công tác tại các cơ quan báo chí Trung ương và địa phương.'
          },
          {
            title: 'Đội ngũ giảng viên uy tín',
            body: 'Quy tụ nhiều Giáo sư, Phó Giáo sư, Tiến sĩ, Nhà báo giàu kinh nghiệm thực tiễn và tâm huyết với nghề.'
          }
        ],
        callout: '🏛️ Tự hào truyền thống Báo chí Cách mạng Việt Nam dưới mái trường Học viện Báo chí và Tuyên truyền.'
      },
      {
        id: 'chuyen-nganh',
        title: 'Các chuyên ngành đào tạo',
        badge: 'KHÁM PHÁ IJC • ĐÀO TẠO',
        lead: 'Khám phá bức tranh đa sắc màu của các chuyên ngành thuộc Viện Báo chí - Truyền thông.',
        cards: [
          {
            title: 'Báo mạng điện tử & Đa phương tiện',
            body: 'Làm chủ kỹ năng sản xuất tin tức số, Megastory, Podcast, dữ liệu báo chí và quản trị tòa soạn hội tụ.'
          },
          {
            title: 'Báo Truyền hình & Phát thanh',
            body: 'Thực hành dẫn chương trình, sản xuất phóng sự, tổ chức sản xuất chương trình tại trường quay hiện đại.'
          },
          {
            title: 'Báo In & Ảnh báo chí',
            body: 'Rèn luyện tư duy phân tích chuyên sâu, kỹ năng phóng sự điều tra và nghệ thuật kể chuyện bằng hình ảnh.'
          }
        ],
        callout: '🎥 Sinh viên được thực hành tác nghiệp thực tế ngay từ năm nhất và năm hai.'
      },
      {
        id: 'co-so-vat-chat',
        title: 'Trường quay & Studio IJC',
        badge: 'KHÁM PHÁ IJC • CƠ SỞ VẬT CHẤT',
        lead: 'Hệ thống phòng thực hành tác nghiệp hiện đại phục vụ nhu cầu sáng tạo nội dung của sinh viên.',
        cards: [
          {
            title: 'Studio Truyền hình & Phát thanh',
            body: 'Trang bị hệ thống máy quay chuyên dụng, bàn dựng, ánh sáng và phòng thu âm cách âm đạt chuẩn.'
          },
          {
            title: 'Phòng Lab Đa phương tiện',
            body: 'Hệ thống máy tính cấu hình cao phục vụ thiết kế đồ họa, dựng phim, xử lý hậu kỳ và xuất bản điện tử.'
          }
        ],
        callout: '✨ Sinh viên có thể đăng ký mượn thiết bị và phòng thực hành theo quy định của Viện.'
      },
      {
        id: 'su-kien-thuong-nien',
        title: 'Dấu ấn sự kiện IJC',
        badge: 'KHÁM PHÁ IJC • HOẠT ĐỘNG',
        lead: 'Những chương trình biểu tượng làm nên thương hiệu sinh viên Viện Báo chí - Truyền thông.',
        cards: [
          {
            title: 'Chào Tân sinh viên - IJC Welcome',
            body: 'Chuỗi sự kiện đồng hành, đêm nhạc hội hoành tráng chào đón thế hệ tân sinh viên mới gia nhập đại gia đình.'
          },
          {
            title: 'Giải Báo chí & Cuộc thi nghiệp vụ',
            body: 'Sân chơi học thuật uy tín nơi sinh viên thể hiện bản lĩnh ngòi bút và góc nhìn sáng tạo.'
          }
        ],
        callout: '🔥 Đừng bỏ lỡ cơ hội trở thành thành viên Ban Tổ chức của các sự kiện lớn ngay từ năm nhất!'
      }
    ]
  },

  {
    id: 'hoc-tap',
    cardTitle: 'HỌC TẬP',
    sidebarTitle: 'HỌC TẬP',
    themeClass: 'folder-theme-hoc-tap',
    windowTheme: 'theme-hoc-tap',
    iconSvg: `
      <svg viewBox="0 0 40 36" width="46" height="42" shape-rendering="crispEdges">
        <rect x="4" y="7" width="15" height="22" fill="#ffffff" stroke="#1d4ed8" stroke-width="2"/>
        <rect x="21" y="7" width="15" height="22" fill="#ffffff" stroke="#1d4ed8" stroke-width="2"/>
        <rect x="7" y="11" width="9" height="2" fill="#088efd"/>
        <rect x="7" y="15" width="9" height="2" fill="#94a3b8"/>
        <rect x="7" y="19" width="7" height="2" fill="#94a3b8"/>
        <rect x="24" y="11" width="9" height="2" fill="#cb0400"/>
        <rect x="24" y="15" width="9" height="2" fill="#94a3b8"/>
        <rect x="24" y="19" width="7" height="2" fill="#94a3b8"/>
      </svg>
    `,
    subtopics: [
      {
        id: 'quy-che-tin-chi',
        title: 'Cẩm nang đào tạo tín chỉ',
        badge: 'HỌC TẬP • QUY CHẾ',
        lead: 'Hiểu đúng về tín chỉ, cách tính điểm trung bình tích lũy (GPA) và điều kiện xét học bổng tại AJC.',
        cards: [
          {
            title: 'Thang điểm & Xếp loại',
            body: 'Điểm học phần kết hợp giữa điểm chuyên cần (10%), điểm kiểm tra giữa kỳ (30%) và thi kết thúc học phần (60%).'
          },
          {
            title: 'Đăng ký tín chỉ thông minh',
            body: 'Theo dõi khung chương trình đào tạo từng kỳ, chuẩn bị sẵn danh sách học phần dự phòng trước giờ mở cổng đăng ký.'
          }
        ],
        callout: '📚 Giữ vững điểm chuyên cần và tích cực phát biểu là bí quyết dễ dàng đạt điểm A môn đại cương!'
      },
      {
        id: 'thu-vien-hoc-lieu',
        title: 'Thư viện & Nguồn học liệu',
        badge: 'HỌC TẬP • TÀI NGUYÊN',
        lead: 'Khai thác tối đa kho tri thức tại Trung tâm Thông tin - Thư viện Học viện Báo chí và Tuyên truyền.',
        cards: [
          {
            title: 'Thư viện truyền thống & Thư viện số',
            body: 'Hàng chục nghìn đầu sách chuyên ngành báo chí, truyền thông, chính trị học cùng hệ thống luận văn, tạp chí điện tử.'
          },
          {
            title: 'Không gian tự học nhóm',
            body: 'Phòng đọc điều hòa yên tĩnh, Wi-Fi tốc độ cao mở cửa phục vụ sinh viên từ thứ Hai đến thứ Bảy.'
          }
        ],
        callout: '🪪 Nhớ mang theo Thẻ sinh viên (hoặc mã sinh viên) khi ra vào thư viện và mượn giáo trình.'
      },
      {
        id: 'nghien-cuu-khoa-hoc',
        title: 'Nghiên cứu khoa học sinh viên',
        badge: 'HỌC TẬP • NCKH',
        lead: 'Cơ hội rèn luyện tư duy học thuật, cộng điểm rèn luyện và chinh phục các giải thưởng nghiên cứu cấp Học viện & Bộ.',
        cards: [
          {
            title: 'Chọn đề tài & Giảng viên hướng dẫn',
            body: 'Sinh viên có thể tham gia cá nhân hoặc theo nhóm từ 2–5 thành viên dưới sự hướng dẫn của giảng viên trong Viện.'
          },
          {
            title: 'Quyền lợi khi tham gia NCKH',
            body: 'Được cộng điểm rèn luyện, ưu tiên xét danh hiệu Sinh viên 5 Tốt và tích lũy nền tảng vững chắc cho khóa luận tốt nghiệp.'
          }
        ],
        callout: '🔬 Hãy bắt đầu từ những vấn đề truyền thông gần gũi với giới trẻ để đề tài vừa mới mẻ vừa thực tế!'
      },
      {
        id: 'hoc-bong-trao-doi',
        title: 'Học bổng & Trao đổi quốc tế',
        badge: 'HỌC TẬP • CƠ HỘI',
        lead: 'Các chương trình học bổng khuyến khích học tập, học bổng doanh nghiệp và giao lưu sinh viên quốc tế.',
        cards: [
          {
            title: 'Học bổng Khuyến khích học tập',
            body: 'Xét theo từng học kỳ dựa trên kết quả GPA và điểm rèn luyện (mức Khá, Giỏi, Xuất sắc).'
          },
          {
            title: 'Học bổng báo chí & Doanh nghiệp',
            body: 'Nhiều suất học bổng từ các cơ quan báo chí, tập đoàn truyền thông dành cho sinh viên vượt khó học tốt.'
          }
        ],
        callout: '🏆 Trau dồi ngoại ngữ (IELTS/TOEIC) từ năm nhất sẽ mở ra nhiều cánh cửa trao đổi quốc tế!'
      }
    ]
  },

  {
    id: 'doi-song',
    cardTitle: 'ĐỜI SỐNG<br/>SINH VIÊN',
    sidebarTitle: 'ĐỜI SỐNG',
    themeClass: 'folder-theme-doi-song',
    windowTheme: 'theme-doi-song',
    iconSvg: `
      <svg viewBox="0 0 36 36" width="44" height="42" shape-rendering="crispEdges">
        <!-- Đầu & tóc -->
        <rect x="13" y="4" width="10" height="4" fill="#2c1e16"/>
        <rect x="13" y="8" width="10" height="7" fill="#ffddb3"/>
        <rect x="19" y="10" width="2" height="2" fill="#2c1e16"/>
        <!-- Áo xanh dương -->
        <rect x="12" y="15" width="12" height="10" fill="#088efd"/>
        <!-- Tay -->
        <rect x="9" y="16" width="3" height="7" fill="#ffddb3"/>
        <rect x="24" y="16" width="3" height="7" fill="#ffddb3"/>
        <!-- Quần & chân bước đi -->
        <rect x="12" y="25" width="5" height="7" fill="#1e293b"/>
        <rect x="19" y="25" width="5" height="6" fill="#1e293b"/>
        <rect x="11" y="32" width="6" height="2" fill="#cb0400"/>
        <rect x="20" y="31" width="6" height="2" fill="#cb0400"/>
      </svg>
    `,
    subtopics: [
      {
        id: 'cau-lac-bo',
        title: 'Mạng lưới Câu lạc bộ',
        badge: 'ĐỜI SỐNG • CÂU LẠC BỘ',
        lead: 'Hơn 30 câu lạc bộ, đội, nhóm từ chuyên môn báo chí, truyền thông đến nghệ thuật, tình nguyện đang chờ đón K47!',
        cards: [
          {
            title: 'CLB Chuyên môn Báo chí - Truyền thông',
            body: 'CLB Báo chí trẻ, CLB Truyền thông, CLB Nhiếp ảnh, CLB Phát thanh - Truyền hình AJC...'
          },
          {
            title: 'CLB Nghệ thuật & Sở thích',
            body: 'Đội Văn nghệ Xung kích, CLB Guitar, CLB Nhảy hiện đại, CLB Tranh biện, CLB Tiếng Anh...'
          },
          {
            title: 'Đội Tình nguyện & Cộng đồng',
            body: 'Đội Sinh viên Tình nguyện Viện Báo chí - Truyền thông, Đội Máu Báo chí với nhiều chiến dịch ý nghĩa.'
          }
        ],
        callout: '🎸 Tham gia ít nhất 1 CLB giúp bạn mở rộng mối quan hệ và rèn luyện kỹ năng mềm cực kỳ hiệu quả!'
      },
      {
        id: 'food-tour-xuan-thuy',
        title: 'Bản đồ ẩm thực Xuân Thủy',
        badge: 'ĐỜI SỐNG • KHÁM PHÁ QUANH TRƯỜNG',
        lead: 'Thiên đường ăn uống ngon - bổ - rẻ quanh khu vực 36 Xuân Thủy, ngõ 165 Cầu Giấy và Trần Quốc Hoàn.',
        cards: [
          {
            title: 'Bữa sáng nhanh gọn trước giờ học',
            body: 'Xôi xéo cổng trường, bánh mì chảo, bún riêu, phở bò quanh ngõ Xuân Thủy chỉ từ 20.000đ – 35.000đ.'
          },
          {
            title: 'Quán cà phê chạy deadline',
            body: 'Rất nhiều quán cà phê yên tĩnh, ổ cắm đầy đủ dọc đường Nguyễn Phong Sắc, Trần Quốc Hoàn và Dịch Vọng Hậu.'
          }
        ],
        callout: '🍜 Giờ cao điểm 11h30 – 12h30 các quán quanh cổng trường khá đông, đi sớm 10 phút sẽ thoải mái hơn nhé!'
      },
      {
        id: 'ky-tuc-xa-nha-tro',
        title: 'Ký túc xá & Kinh nghiệm thuê trọ',
        badge: 'ĐỜI SỐNG • CHỖ Ở',
        lead: 'Hướng dẫn đăng ký ở Ký túc xá Học viện và những lưu ý quan trọng khi tìm nhà trọ tại Hà Nội.',
        cards: [
          {
            title: 'Ký túc xá Học viện Báo chí',
            body: 'Nằm ngay trong khuôn viên trường, an ninh đảm bảo, chi phí tiết kiệm, thuận tiện di chuyển lên giảng đường.'
          },
          {
            title: 'Lưu ý thuê trọ an toàn',
            body: 'Ưu tiên khu vực Cầu Giấy, Mỹ Đình, Cổ Nhuế; kiểm tra kỹ hợp đồng, giá điện nước và hệ thống phòng cháy chữa cháy.'
          }
        ],
        callout: '🏠 Cảnh giác với các bài đăng cho thuê trọ giá quá rẻ yêu cầu chuyển khoản giữ chỗ trước khi xem phòng.'
      },
      {
        id: 'xe-buyt-di-chuyen',
        title: 'Tuyến xe buýt qua cổng AJC',
        badge: 'ĐỜI SỐNG • DI CHUYỂN',
        lead: 'Danh sách các tuyến xe buýt đi ngang qua điểm dừng Học viện Báo chí và Tuyên truyền (36 Xuân Thủy).',
        cards: [
          {
            title: 'Các tuyến buýt tiêu biểu',
            body: 'Tuyến 16, 20A, 26, 27, 32, 34, 39, 49, E05... kết nối hầu hết các quận nội thành và bến xe lớn.'
          },
          {
            title: 'Làm vé tháng xe buýt sinh viên',
            body: 'Đăng ký trực tuyến qua ứng dụng Tìm Buýt / Thẻ vé giao thông Hà Nội để hưởng mức ưu đãi chỉ 70.000đ – 140.000đ/tháng.'
          }
        ],
        callout: '🚌 Tuyến đường sắt đô thị Nhổn - Ga Hà Nội ngay trên trục Xuân Thủy cũng giúp K47 di chuyển siêu nhanh!'
      }
    ]
  },

  {
    id: 'tin-tuc',
    cardTitle: 'TIN TỨC',
    sidebarTitle: 'TIN TỨC',
    themeClass: 'folder-theme-tin-tuc',
    windowTheme: 'theme-tin-tuc',
    iconSvg: `
      <svg viewBox="0 0 40 36" width="46" height="42" shape-rendering="crispEdges">
        <rect x="5" y="5" width="24" height="26" fill="#ffffff" stroke="#912c19" stroke-width="2"/>
        <rect x="29" y="9" width="6" height="22" fill="#ffd9cc" stroke="#912c19" stroke-width="2"/>
        <rect x="9" y="9" width="16" height="4" fill="#cb0400"/>
        <rect x="9" y="16" width="7" height="10" fill="#ffc62f"/>
        <rect x="18" y="16" width="7" height="2" fill="#475569"/>
        <rect x="18" y="20" width="7" height="2" fill="#475569"/>
        <rect x="18" y="24" width="7" height="2" fill="#475569"/>
      </svg>
    `,
    subtopics: [
      {
        id: 'tin-tuyen-sinh-nhap-hoc',
        title: 'Thông báo nhập học K47',
        badge: 'TIN TỨC • MỚI NHẤT',
        lead: 'Cập nhật lịch trình đón tiếp Tân sinh viên K47, phân lớp hành chính và kế hoạch học tập học kỳ I.',
        cards: [
          {
            title: 'Lịch đón tiếp trực tiếp tại Hội trường lớn',
            body: 'Các bàn hướng dẫn của Viện Báo chí - Truyền thông hỗ trợ kiểm tra hồ sơ, nhận quà chào tân và chụp ảnh check-in.'
          },
          {
            title: 'Kích hoạt tài khoản Email & Cổng đào tạo',
            body: 'Sinh viên nhận tài khoản định danh @st.ajc.edu.vn để truy cập hệ thống học tập và nhận thông báo chính thức.'
          }
        ],
        callout: '📰 Theo dõi thường xuyên mục Tin tức để không bỏ lỡ các mốc thời gian quan trọng trong tháng đầu tiên.'
      },
      {
        id: 'su-kien-chao-tan',
        title: 'Chuỗi sự kiện Chào Tân K47',
        badge: 'TIN TỨC • SỰ KIỆN',
        lead: 'Hành trình trải nghiệm văn hóa Báo chí đầy bùng nổ dành riêng cho thế hệ K47.',
        cards: [
          {
            title: 'Ngày hội Kết nối & Định hướng',
            body: 'Gặp gỡ các anh chị khóa trên, tham gia trò chơi teambuilding và khám phá các gian hàng câu lạc bộ.'
          },
          {
            title: 'Đêm Đại nhạc hội Chào Tân',
            body: 'Sân khấu nghệ thuật được đầu tư công phu với những tiết mục đặc sắc mang đậm bản sắc sinh viên Báo chí.'
          }
        ],
        callout: '🎉 Hãy sẵn sàng cháy hết mình cùng đại gia đình IJC!'
      },
      {
        id: 'guong-mat-sinh-vien',
        title: 'Gương mặt sinh viên tiêu biểu',
        badge: 'TIN TỨC • TRUYỀN CẢM HỨNG',
        lead: 'Những câu chuyện thành công và hành trình chinh phục giải thưởng báo chí của sinh viên Viện Báo chí - Truyền thông.',
        cards: [
          {
            title: 'Giải Báo chí Quốc gia & Giải Búa liềm vàng',
            body: 'Nhiều nhóm tác giả sinh viên IJC vinh dự đạt giải cao với các tác phẩm đa phương tiện giàu tính nhân văn.'
          },
          {
            title: 'Thủ khoa & Sinh viên 5 Tốt cấp Trung ương',
            body: 'Tấm gương học tập xuất sắc kết hợp hoạt động Đoàn - Hội năng nổ của các thế hệ đi trước.'
          }
        ],
        callout: '🌟 K47 hoàn toàn có thể viết tiếp những trang thành tích rực rỡ ấy!'
      },
      {
        id: 'co-hoi-thuc-tap',
        title: 'Tuyển dụng & Thực tập sớm',
        badge: 'TIN TỨC • NGHỀ NGHIỆP',
        lead: 'Thông tin tuyển cộng tác viên từ các tòa soạn báo điện tử, đài truyền hình và agency truyền thông.',
        cards: [
          {
            title: 'Cộng tác viên tại các cơ quan báo chí',
            body: 'Cơ hội viết bài, sản xuất video và học hỏi quy trình làm báo chuyên nghiệp ngay khi còn ngồi trên ghế nhà trường.'
          },
          {
            title: 'Workshop kỹ năng nghề nghiệp',
            body: 'Các buổi chia sẻ định kỳ cùng nhà báo, đạo diễn, nhà sản xuất nội dung số nổi tiếng.'
          }
        ],
        callout: '💼 Chuẩn bị sớm một Portfolio cá nhân lưu giữ các bài viết, sản phẩm ảnh/video ngay từ năm nhất nhé!'
      }
    ]
  },

  {
    id: 'tan-sinh-vien',
    cardTitle: 'TÂN SINH VIÊN',
    sidebarTitle: 'TÂN SINH VIÊN',
    themeClass: 'folder-theme-tan-sinh-vien',
    windowTheme: 'theme-tan-sinh-vien',
    iconSvg: `
      <svg viewBox="0 0 40 36" width="46" height="42" shape-rendering="crispEdges">
        <rect x="19" y="4" width="2" height="7" fill="#186b42"/>
        <rect x="13" y="4" width="6" height="4" fill="#29b13b"/>
        <rect x="21" y="4" width="6" height="4" fill="#29b13b"/>
        <rect x="11" y="11" width="18" height="17" rx="5" fill="#81da5a" stroke="#186b42" stroke-width="2"/>
        <rect x="15" y="17" width="3" height="3" fill="#1e293b"/>
        <rect x="22" y="17" width="3" height="3" fill="#1e293b"/>
        <rect x="17" y="23" width="6" height="2" fill="#cb0400"/>
      </svg>
    `,
    subtopics: [
      {
        id: 'checklist-nhap-hoc',
        title: 'Checklist việc cần làm tuần đầu',
        badge: 'GÓC TÂN SINH VIÊN • K47',
        lead: 'Danh sách các đầu việc quan trọng giúp K47 bắt nhịp cuộc sống đại học trơn tru nhất.',
        cards: [
          {
            title: '1. Hoàn thiện hồ sơ & Thẻ sinh viên',
            body: 'Nộp đủ giấy tờ theo hướng dẫn, chụp ảnh thẻ sinh viên và liên kết tài khoản ngân hàng nhận học bổng.'
          },
          {
            title: '2. Tham gia nhóm lớp & Đoàn - Hội',
            body: 'Kết nối với Ban cán sự lớp lâm thời, Cố vấn học tập và nhóm cộng đồng Tân sinh viên Viện Báo chí.'
          },
          {
            title: '3. Khám sức khỏe đầu khóa',
            body: 'Thực hiện khám sức khỏe theo lịch phân chia từng lớp tại Trạm Y tế Học viện.'
          }
        ],
        callout: '✅ Đánh dấu hoàn thành từng mục để tự tin bước vào tuần học chính thức đầu tiên!'
      },
      {
        id: 'bi-kip-song-sot',
        title: 'Bí kíp "sống sót" năm nhất AJC',
        badge: 'GÓC TÂN SINH VIÊN • KINH NGHIỆM',
        lead: 'Những lời khuyên thực tế từ các anh chị K44, K45, K46 dành tặng em út K47.',
        cards: [
          {
            title: 'Đừng ngại làm việc nhóm & Thuyết trình',
            body: 'Ở AJC, kỹ năng thuyết trình, phản biện và làm việc nhóm chiếm tỷ trọng lớn trong hầu hết các học phần.'
          },
          {
            title: 'Cân bằng giữa học tập và hoạt động ngoại khóa',
            body: 'Hãy quản lý thời gian khoa học để vừa trải nghiệm thanh xuân rực rỡ vừa giữ vững kết quả học tập.'
          }
        ],
        callout: '🌱 Mỗi ngày một bước tiến nhỏ, "từ người lạ thành người nhà" nhanh thôi!'
      },
      {
        id: 'cau-hoi-thuong-gap',
        title: 'Giải đáp thắc mắc (FAQ)',
        badge: 'GÓC TÂN SINH VIÊN • HỎI ĐÁP',
        lead: 'Tổng hợp những câu hỏi được Tân sinh viên K47 quan tâm nhiều nhất.',
        cards: [
          {
            title: 'Học Giáo dục thể chất & Quốc phòng ở đâu?',
            body: 'Giáo dục thể chất học tại sân thể thao Học viện; Giáo dục Quốc phòng - An ninh học tập trung theo đợt thông báo của nhà trường.'
          },
          {
            title: 'Có thể học song ngành tại AJC không?',
            body: 'Có! Sau năm nhất, nếu đủ điều kiện về điểm GPA, sinh viên có thể đăng ký học thêm chương trình đào tạo thứ hai.'
          }
        ],
        callout: '💬 Bạn còn câu hỏi nào khác? Hãy nhắn tin ngay cho Fanpage Liên Chi hội Viện Báo chí - Truyền thông nhé!'
      },
      {
        id: 'loi-nhan-gui-k47',
        title: 'Thư gửi K47 thân thương',
        badge: 'GÓC TÂN SINH VIÊN • CHÀO MỪNG',
        lead: 'Gửi những tân binh K47 vừa bước qua cánh cổng 36 Xuân Thủy với bao háo hức và ước mơ.',
        cards: [
          {
            title: 'Chúc mừng bạn đã trở thành một phần của IJC!',
            body: 'Bốn năm đại học tại Viện Báo chí - Truyền thông sẽ là quãng thời gian rực rỡ nhất với những người bạn đồng hành tuyệt vời.'
          },
          {
            title: 'Hãy dám thử thách và tỏa sáng',
            body: 'Đừng ngại sai, đừng ngại bắt đầu. Ngòi bút, ống kính và tiếng nói của bạn sẽ tạo nên những giá trị tích cực cho cộng đồng.'
          }
        ],
        callout: '❤️ Chào mừng K47 về nhà — IJC yêu thương các bạn!'
      }
    ]
  }
];

export const LESSON_TITLES = {
  1: 'Chào hỏi cơ bản',
  2: 'Tên tuổi & Giới thiệu',
  3: 'Bạn bè & Ngôn ngữ',
  4: 'Gia đình & Tuổi tác',
  5: 'Số đếm & Năm tháng',
  6: 'Kỹ năng & Ẩm thực',
  7: 'Ngày tháng & Lịch trình',
  8: 'Ăn uống & Mua sắm',
  9: 'Giá cả & Đồ vật',
  10: 'Vị trí & Phương hướng',
  11: 'Công việc & Nơi chốn',
  12: 'Thời gian & Sinh hoạt',
  13: 'Thời tiết & Giao tiếp',
  14: 'Sở thích & Đời sống',
  15: 'Đi lại & Du lịch',
  16: 'Giao tiếp & Xã giao',
  17: 'Gia đình & Mối quan hệ',
  18: 'Cơ thể & Sức khỏe',
  19: 'Thời gian & Lịch trình',
  20: 'Ăn uống & Nhà hàng',
  21: 'Mua sắm & Tiền bạc',
  22: 'Nhà cửa & Đồ dùng',
  23: 'Giao thông & Phương hướng',
  24: 'Trường học & Học tập',
  25: 'Công việc & Nghề nghiệp',
  26: 'Công nghệ & Internet',
  27: 'Sở thích & Thể thao',
  28: 'Thời tiết & Thiên nhiên',
  29: 'Cảm xúc & Tính cách',
  30: 'Hành động & Liên từ',
};

export const BATTLE_SCOPES = [
  {
    id: 'lesson-1-5',
    label: 'Bài 1 – 5',
    subtitle: 'Nhập môn & Giao tiếp cơ bản',
    minLesson: 1,
    maxLesson: 5,
  },
  {
    id: 'lesson-6-10',
    label: 'Bài 6 – 10',
    subtitle: 'Đời sống, Mua sắm & Vị trí',
    minLesson: 6,
    maxLesson: 10,
  },
  {
    id: 'lesson-11-15',
    label: 'Bài 11 – 15',
    subtitle: 'Thời gian, Thời tiết & Di chuyển',
    minLesson: 11,
    maxLesson: 15,
  },
  {
    id: 'all',
    label: 'Toàn bộ HSK 1',
    subtitle: 'Thử thách trọn bộ 15 bài',
    minLesson: 1,
    maxLesson: 15,
  },
];

export const HERO_CLASSES = [
  {
    id: 'swordsman',
    name: 'Blossom',
    hanziTitle: '花花',
    role: 'Thủ lĩnh tốc độ',
    skillName: 'Hơi Thở Băng Giá',
    skillDescription:
      'Trả lời đúng trong 4 giây đầu tung tia năng lượng hồng chí mạng, tăng +25% sát thương.',
    accent: 'from-pink-500/20 to-rose-600/20',
    borderActive: 'border-pink-400 shadow-[0_0_24px_-4px_rgba(244,114,182,0.45)]',
    badgeClass: 'bg-pink-500/15 text-pink-300 border-pink-400/30',
    iconColor: 'text-pink-400',
    stats: { atk: 90, def: 60, spd: 95 },
  },
  {
    id: 'archer',
    name: 'Bubbles',
    hanziTitle: '泡泡',
    role: 'Sóng âm chuẩn xác',
    skillName: 'Sóng Âm Siêu Thanh',
    skillDescription:
      'Chuỗi 3 câu đúng liên tiếp kích hoạt sóng âm xanh dương xuyên giáp, gây thêm sát thương.',
    accent: 'from-sky-500/20 to-blue-600/20',
    borderActive: 'border-sky-400 shadow-[0_0_24px_-4px_rgba(56,189,248,0.45)]',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    iconColor: 'text-sky-400',
    stats: { atk: 85, def: 55, spd: 90 },
  },
  {
    id: 'mage',
    name: 'Bliss',
    hanziTitle: '布利斯',
    role: 'Bùng nổ năng lượng',
    skillName: 'Lôi Điện Tím',
    skillDescription:
      'Mỗi câu đúng tích lũy 1 tầng siêu năng lực; đủ 3 tầng phóng tia sét tím gây sát thương cực lớn.',
    accent: 'from-purple-500/20 to-violet-600/20',
    borderActive: 'border-purple-400 shadow-[0_0_24px_-4px_rgba(192,132,252,0.45)]',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-400/30',
    iconColor: 'text-purple-400',
    stats: { atk: 95, def: 50, spd: 75 },
  },
  {
    id: 'monk',
    name: 'Buttercup',
    hanziTitle: '毛毛',
    role: 'Sức mạnh bền bỉ',
    skillName: 'Cú Đấm Siêu Lực',
    skillDescription:
      'Giảm 30% sát thương nhận vào khi trả lời sai và hồi sinh lực sau mỗi 2 câu đúng.',
    accent: 'from-emerald-500/20 to-green-600/20',
    borderActive: 'border-emerald-400 shadow-[0_0_24px_-4px_rgba(52,211,153,0.45)]',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    iconColor: 'text-emerald-400',
    stats: { atk: 70, def: 95, spd: 70 },
  },
];

export const LEADERBOARD_TOP5 = [
  {
    rank: 1,
    name: 'Thanh Phong Kiếm',
    className: 'Blossom',
    title: 'Trạng Nguyên HSK',
    score: 2480,
    winRate: '94%',
    streak: 14,
  },
  {
    rank: 2,
    name: 'Bạch Hạc Tiên Tử',
    className: 'Bliss',
    title: 'Học Sĩ Cấp Cao',
    score: 2315,
    winRate: '91%',
    streak: 9,
  },
  {
    rank: 3,
    name: 'Lâm Xung Thần Tiễn',
    className: 'Bubbles',
    title: 'Bách Phát Bách Trúng',
    score: 2190,
    winRate: '88%',
    streak: 7,
  },
  {
    rank: 4,
    name: 'Tĩnh Tâm Đại Sư',
    className: 'Buttercup',
    title: 'Kim Cang Bất Hoại',
    score: 2040,
    winRate: '85%',
    streak: 6,
  },
  {
    rank: 5,
    name: 'Tiểu Long Nữ',
    className: 'Blossom',
    title: 'Tân Tú Giang Hồ',
    score: 1925,
    winRate: '82%',
    streak: 5,
  },
];

export const GAME_RULES = [
  {
    title: 'Đấu trí 1v1 theo lượt câu hỏi HSK 1',
    detail:
      'Mỗi lượt hệ thống đưa ra câu hỏi nhận diện Hanzi, Pinyin hoặc Nghĩa tiếng Việt trong phạm vi bài học bạn đã chọn.',
  },
  {
    title: 'Trả lời nhanh & chính xác để tấn công',
    detail:
      'Trả lời đúng sẽ tung đòn tấn công đối thủ trên võ đài 3D; trả lời càng nhanh, sát thương cơ bản càng cao.',
  },
  {
    title: 'Kích hoạt tuyệt kỹ Power of Four',
    detail:
      'Mỗi nhân vật (Blossom, Bubbles, Bliss, Buttercup) sở hữu siêu năng lực riêng giúp xoay chuyển cục diện trận đấu.',
  },
  {
    title: 'Điều kiện chiến thắng',
    detail:
      'Đưa thanh sinh lực (HP) của đối thủ về 0 hoặc đạt điểm số cao hơn sau 10 hiệp đấu để giành chiến thắng và tích điểm xếp hạng.',
  },
];

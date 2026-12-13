// Bilingual Grammar, Word-Order Diagrams & A/B Sample Dialogues for HSK 3.0 Lessons 16–30

const RAW_EXTRA = [
  {
    lesson: 16,
    vi: { title: 'Bài 16: 您好 — Giao tiếp & Xã giao nâng cao', theme: 'Kính ngữ 您, giới thiệu bản thân và câu nhờ giúp đỡ lịch sự' },
    en: { title: 'Lesson 16: 您好 — Social & Politeness', theme: 'Polite pronoun 您, self-introductions, and courteous requests' },
    grammar: [
      {
        pattern: '请问，...吗？  |  请 + Động từ + 一下',
        vi: {
          title: 'Hỏi lịch sự với "请问" và làm nhẹ động tác với "一下"',
          wordOrder: ['请问 (Xin hỏi)', 'Chủ ngữ', 'Động từ + 一下', 'Tân ngữ'],
          explanation: 'Đặt "请问" ở đầu câu hỏi để thể hiện sự lịch sự. Thêm "一下" sau động từ (介绍一下, 帮我一下) giúp câu đề nghị nghe nhẹ nhàng, tự nhiên hơn.',
          exMeaning: 'Xin hỏi, bạn có thể giới thiệu một chút về bản thân không?',
        },
        en: {
          title: 'Polite questions with "请问" & softening actions with "一下"',
          wordOrder: ['请问 (Excuse me)', 'Subject', 'Verb + 一下', 'Object'],
          explanation: 'Place "请问" at the start of a question to sound polite. Adding "一下" after a verb (介绍一下, 帮我一下) softens the request into "a bit / briefly".',
          exMeaning: 'Excuse me, could you briefly introduce yourself?',
        },
        exHanzi: '请问，你能介绍一下你自己吗？',
        exPinyin: 'Qǐngwèn, nǐ néng jièshào yíxià nǐ zìjǐ ma?',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Làm quen & nhờ giúp đỡ',
      enTitle: 'Dialogue: Getting acquainted & asking for help',
      lines: [
        { speaker: 'A', hanzi: '您好！欢迎来到我们学校。', pinyin: 'Nín hǎo! Huānyíng láidào wǒmen xuéxiào.', vi: 'Chào ngài! Chào mừng đến với trường chúng tôi.', en: 'Hello! Welcome to our school.' },
        { speaker: 'B', hanzi: '谢谢！请问，图书馆在哪儿？', pinyin: 'Xièxie! Qǐngwèn, túshūguǎn zài nǎr?', vi: 'Cảm ơn! Xin hỏi thư viện ở đâu ạ?', en: 'Thank you! Excuse me, where is the library?' },
        { speaker: 'A', hanzi: '我带你去吧，明天我们也可以再见面聊天。', pinyin: 'Wǒ dài nǐ qù ba, míngtiān wǒmen yě kěyǐ zài jiànmiàn liáotiān.', vi: 'Để tôi dẫn bạn đi nhé, ngày mai chúng ta cũng có thể gặp lại trò chuyện.', en: 'Let me take you there; we can also meet and chat again tomorrow.' },
      ],
    },
  },
  {
    lesson: 17,
    vi: { title: 'Bài 17: 家人 — Gia đình & Mối quan hệ', theme: 'Gọi tên thành viên gia đình, câu so sánh cơ bản với "比"' },
    en: { title: 'Lesson 17: 家人 — Family & Relationships', theme: 'Family members and basic comparisons with "比"' },
    grammar: [
      {
        pattern: 'A + 比 + B + Tính từ (+ Số lượng)',
        vi: {
          title: 'Câu so sánh hơn với "比" (bǐ)',
          wordOrder: ['Đối tượng A', '比 (hơn)', 'Đối tượng B', 'Tính từ', 'Mức chênh lệch'],
          explanation: 'Dùng cấu trúc "A 比 B + Tính từ" để so sánh. Lưu ý KHÔNG thêm "很" trước tính từ trong câu so sánh chữ 比; có thể thêm số chênh lệch ở cuối (大三岁).',
          exMeaning: 'Chị gái lớn hơn tôi 3 tuổi.',
        },
        en: {
          title: 'Comparisons using "比" (bǐ)',
          wordOrder: ['Subject A', '比 (than)', 'Subject B', 'Adjective', 'Difference'],
          explanation: 'Use "A 比 B + Adj" to compare two things. Never put "很" before the adjective in a 比 sentence; specific differences go at the end (大三岁).',
          exMeaning: 'My older sister is 3 years older than me.',
        },
        exHanzi: '姐姐比我大三岁。',
        exPinyin: 'Jiějie bǐ wǒ dà sān suì.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Kể về gia đình',
      enTitle: 'Dialogue: Talking about family',
      lines: [
        { speaker: 'A', hanzi: '你家有几口人？', pinyin: 'Nǐ jiā yǒu jǐ kǒu rén?', vi: 'Nhà bạn có mấy người?', en: 'How many people are in your family?' },
        { speaker: 'B', hanzi: '有爷爷、奶奶、父母、哥哥和我，一共六口人。', pinyin: 'Yǒu yéye, nǎinai, fùmǔ, gēge hé wǒ, yígòng liù kǒu rén.', vi: 'Có ông nội, bà nội, bố mẹ, anh trai và tôi, tổng cộng 6 người.', en: 'Grandpa, grandma, parents, older brother and me — six in total.' },
        { speaker: 'A', hanzi: '周末我常陪家人一起吃饭。', pinyin: 'Zhōumò wǒ cháng péi jiārén yìqǐ chīfàn.', vi: 'Cuối tuần tôi thường ăn cơm cùng người nhà.', en: 'On weekends I often eat together with my family.' },
      ],
    },
  },
  {
    lesson: 18,
    vi: { title: 'Bài 18: 身体 — Cơ thể & Sức khỏe', theme: 'Mô tả triệu chứng sức khỏe, câu khuyên nhủ với "别" và "多"' },
    en: { title: 'Lesson 18: 身体 — Body & Health', theme: 'Describing symptoms and giving advice with "别" and "多"' },
    grammar: [
      {
        pattern: '别 + Động từ + 了  |  多 + Động từ',
        vi: {
          title: 'Câu khuyên ngăn với "别" và khuyên làm nhiều hơn với "多"',
          wordOrder: ['别 (Đừng) / 多 (Nên... nhiều)', 'Động từ', 'Tân ngữ', '了 / 吧'],
          explanation: '"别 + V + 了" dùng để khuyên ai đừng làm gì. "多 + V" đặt trước động từ để khuyên nên làm việc gì đó nhiều hơn (多喝水, 多休息).',
          exMeaning: 'Trời lạnh rồi, đừng để bị cảm nhé, hãy uống nhiều nước nóng.',
        },
        en: {
          title: 'Advising with "别" (don\'t) and "多" (do more)',
          wordOrder: ['别 / 多', 'Verb', 'Object', '了 / 吧'],
          explanation: '"别 + Verb + 了" advises someone not to do something. Placing "多" before a verb means "do more of" (多喝水, 多休息).',
          exMeaning: 'It\'s cold — don\'t catch a cold, and drink more hot water.',
        },
        exHanzi: '天气冷，别感冒了，多喝热水吧。',
        exPinyin: 'Tiānqì lěng, bié gǎnmào le, duō hē rèshuǐ ba.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Hỏi thăm khi bị ốm',
      enTitle: 'Dialogue: Checking in when sick',
      lines: [
        { speaker: 'A', hanzi: '你怎么了？看起来有点累。', pinyin: 'Nǐ zěnme le? Kànqǐlái yǒudiǎn lèi.', vi: 'Bạn sao thế? Trông có vẻ hơi mệt.', en: 'What\'s wrong? You look a bit tired.' },
        { speaker: 'B', hanzi: '我感冒了，有点头疼，不想吃饭。', pinyin: 'Wǒ gǎnmào le, yǒudiǎn tóuténg, bù xiǎng chīfàn.', vi: 'Tôi bị cảm rồi, hơi đau đầu, không muốn ăn.', en: 'I caught a cold, have a slight headache, and don\'t feel like eating.' },
        { speaker: 'A', hanzi: '记得按时吃药，好好休息，祝你身体健康！', pinyin: 'Jìde ànshí chīyào, hǎohǎo xiūxi, zhù nǐ shēntǐ jiànkāng!', vi: 'Nhớ uống thuốc đúng giờ, nghỉ ngơi tốt nhé, chúc bạn mau khỏe!', en: 'Remember to take your medicine on time, rest well, and get well soon!' },
      ],
    },
  },
  {
    lesson: 19,
    vi: { title: 'Bài 19: 时间 — Thời gian & Lịch trình', theme: 'Diễn đạt mốc thời gian với "以前 / 以后" và thói quen "每天 / 常常"' },
    en: { title: 'Lesson 19: 时间 — Time & Schedule', theme: 'Expressing "before / after" (以前/以后) and daily routines' },
    grammar: [
      {
        pattern: 'Sự việc / Thời điểm + 以前 / 以后 + Mệnh đề chính',
        vi: {
          title: 'Cấu trúc "trước khi / sau khi" với 以前 và 以后',
          wordOrder: ['Sự việc / Mốc thời gian', '以前 (trước) / 以后 (sau)', 'Chủ ngữ', 'Động từ'],
          explanation: 'Khác với tiếng Việt, "以前" và "以后" đứng SAU sự việc hoặc mốc thời gian (下课以后 = sau khi tan học, 八点以前 = trước 8 giờ).',
          exMeaning: 'Sau khi tan học chúng ta đi uống trà nhé.',
        },
        en: {
          title: '"Before / After" with 以前 and 以后',
          wordOrder: ['Event / Time', '以前 / 以后', 'Subject', 'Verb'],
          explanation: 'Unlike English, 以前 (before) and 以后 (after) are placed AFTER the event or time phrase (下课以后 = after class).',
          exMeaning: 'After class, let\'s go drink tea.',
        },
        exHanzi: '下课以后，我们去喝茶吧。',
        exPinyin: 'Xiàkè yǐhòu, wǒmen qù hēchá ba.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Hẹn lịch cuối tuần',
      enTitle: 'Dialogue: Making weekend plans',
      lines: [
        { speaker: 'A', hanzi: '周末你有时间吗？', pinyin: 'Zhōumò nǐ yǒu shíjiān ma?', vi: 'Cuối tuần bạn có rảnh không?', en: 'Do you have time this weekend?' },
        { speaker: 'B', hanzi: '我每天早上学习一个小时，下午都有时间。', pinyin: 'Wǒ měitiān zǎoshang xuéxí yí ge xiǎoshí, xiàwǔ dōu yǒu shíjiān.', vi: 'Mỗi sáng tôi học một tiếng, buổi chiều đều rảnh.', en: 'I study for an hour every morning and am free in the afternoon.' },
        { speaker: 'A', hanzi: '那我们周六下午三点半见！', pinyin: 'Nà wǒmen Zhōuliù xiàwǔ sān diǎn bàn jiàn!', vi: 'Vậy chiều thứ Bảy 3 giờ rưỡi gặp nhé!', en: 'Then let\'s meet Saturday at 3:30 p.m.!' },
      ],
    },
  },
  {
    lesson: 20,
    vi: { title: 'Bài 20: 饭馆 — Ăn uống & Nhà hàng', theme: 'Gọi món trong nhà hàng, diễn đạt "vừa... vừa..." với "又...又..."' },
    en: { title: 'Lesson 20: 饭馆 — Food & Dining', theme: 'Ordering at a restaurant & "both... and..." with "又...又..."' },
    grammar: [
      {
        pattern: 'Chủ ngữ + 又 + Tính từ 1 + 又 + Tính từ 2',
        vi: {
          title: 'Cấu trúc "vừa... vừa..." với 又...又...',
          wordOrder: ['Chủ ngữ', '又 (vừa)', 'Tính từ 1', '又 (vừa)', 'Tính từ 2'],
          explanation: 'Dùng "又...又..." để mô tả hai đặc điểm cùng tồn tại của sự vật (như đồ ăn vừa ngon vừa rẻ, táo vừa giòn vừa ngọt).',
          exMeaning: 'Món ăn của nhà hàng này vừa ngon vừa rẻ.',
        },
        en: {
          title: '"Both... and..." with 又...又...',
          wordOrder: ['Subject', '又', 'Adjective 1', '又', 'Adjective 2'],
          explanation: 'Use "又 + Adj1 + 又 + Adj2" to describe two qualities that exist at the same time.',
          exMeaning: 'This restaurant\'s food is both delicious and cheap.',
        },
        exHanzi: '这家饭馆的菜又好吃又便宜。',
        exPinyin: 'Zhè jiā fànguǎn de cài yòu hǎochī yòu piányi.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Gọi món tại nhà hàng',
      enTitle: 'Dialogue: Ordering food at a restaurant',
      lines: [
        { speaker: 'A', hanzi: '服务员，请给我菜单，我们可以点菜了吗？', pinyin: 'Fúwùyuán, qǐng gěi wǒ càidān, wǒmen kěyǐ diǎncài le ma?', vi: 'Phục vụ ơi, cho tôi thực đơn, chúng tôi gọi món được chưa?', en: 'Server, please bring the menu. May we order now?' },
        { speaker: 'B', hanzi: '可以！你们想吃面条还是饺子？', pinyin: 'Kěyǐ! Nǐmen xiǎng chī miàntiáo háishi jiǎozi?', vi: 'Được ạ! Các bạn muốn ăn mì hay sủi cảo?', en: 'Of course! Would you like noodles or dumplings?' },
        { speaker: 'A', hanzi: '我要一盘饺子和一杯冰果汁，谢谢。', pinyin: 'Wǒ yào yì pán jiǎozi hé yì bēi bīng guǒzhī, xièxie.', vi: 'Tôi gọi một đĩa sủi cảo và một ly nước ép lạnh, cảm ơn.', en: 'I\'ll have a plate of dumplings and an iced juice, thanks.' },
      ],
    },
  },
  {
    lesson: 21,
    vi: { title: 'Bài 21: 超市 — Mua sắm & Tiền bạc', theme: 'Hỏi giá, dùng số đếm 两/百/千 và lượng từ quần áo 件/双' },
    en: { title: 'Lesson 21: 超市 — Shopping & Money', theme: 'Asking prices, using 两/百/千, and clothing measure words 件/双' },
    grammar: [
      {
        pattern: '两 + Lượng từ + Danh từ  (KHÔNG dùng 二 trước lượng từ)',
        vi: {
          title: 'Phân biệt "两" (liǎng) và "二" (èr) khi mua sắm',
          wordOrder: ['两 (Hai)', 'Lượng từ (件 / 双 / 个)', 'Danh từ'],
          explanation: 'Khi đếm số lượng 2 trước lượng từ (个, 件, 双, 块, 百, 千) luôn dùng "两": 两件衣服, 两百块. Khi đọc số đếm thông thường (12, 20, số thứ tự) dùng "二".',
          exMeaning: 'Tôi muốn mua hai chiếc áo và một đôi giày.',
        },
        en: {
          title: 'Using "两" (liǎng) vs "二" (èr) with measure words',
          wordOrder: ['两 (Two)', 'Measure word (件 / 双 / 个)', 'Noun'],
          explanation: 'Always use "两" before measure words (两件衣服, 两百块). Use "二" for counting, dates, and multi-digit numbers like 12 or 20.',
          exMeaning: 'I want to buy two shirts and a pair of shoes.',
        },
        exHanzi: '我要买两件衣服和一双鞋。',
        exPinyin: 'Wǒ yào mǎi liǎng jiàn yīfu hé yì shuāng xié.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Mua quần áo ở trung tâm thương mại',
      enTitle: 'Dialogue: Buying clothes at the mall',
      lines: [
        { speaker: 'A', hanzi: '请问，这件白衣服多少钱？', pinyin: 'Qǐngwèn, zhè jiàn bái yīfu duōshao qián?', vi: 'Xin hỏi chiếc áo trắng này bao nhiêu tiền?', en: 'Excuse me, how much is this white shirt?' },
        { speaker: 'B', hanzi: '两百元，现在很便宜。', pinyin: 'Liǎng bǎi yuán, xiànzài hěn piányi.', vi: '200 tệ, hiện đang rất rẻ đấy.', en: '200 yuan — it\'s very cheap right now.' },
        { speaker: 'A', hanzi: '好，那我要这件，还要一双黑鞋。', pinyin: 'Hǎo, nà wǒ yào zhè jiàn, hái yào yì shuāng hēi xié.', vi: 'Được, vậy tôi lấy chiếc này, thêm một đôi giày đen nữa.', en: 'Great, I\'ll take this one and a pair of black shoes too.' },
      ],
    },
  },
  {
    lesson: 22,
    vi: { title: 'Bài 22: 房间 — Nhà cửa & Đồ dùng', theme: 'Mô tả trạng thái tồn tại với "V + 着" (đặt, treo, mở)' },
    en: { title: 'Lesson 22: 房间 — Home & Objects', theme: 'Describing states & placement using "Verb + 着"' },
    grammar: [
      {
        pattern: 'Nơi chốn + Động từ + 着 + Danh từ',
        vi: {
          title: 'Câu tồn tại với "着" (zhe)',
          wordOrder: ['Nơi chốn', 'Động từ + 着', 'Số lượng + Đồ vật'],
          explanation: 'Dùng "V + 着" để diễn tả trạng thái đang duy trì của sự vật (桌子上放着一瓶花 = trên bàn đang đặt một bình hoa).',
          exMeaning: 'Trên bàn đang đặt một bình hoa và một quyển vở.',
        },
        en: {
          title: 'Existence & ongoing state with "着" (zhe)',
          wordOrder: ['Location', 'Verb + 着', 'Quantity + Object'],
          explanation: '"Verb + 着" describes a continuous state or how objects are placed (桌子上放着一瓶花 = a vase of flowers sits on the table).',
          exMeaning: 'On the table sit a vase of flowers and a notebook.',
        },
        exHanzi: '桌子上放着一瓶花和一个本子。',
        exPinyin: 'Zhuōzi shàng fàngzhe yì píng huā hé yí ge běnzi.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Tìm đồ dùng trong phòng',
      enTitle: 'Dialogue: Finding things in the room',
      lines: [
        { speaker: 'A', hanzi: '你看见我的钥匙和眼镜了吗？', pinyin: 'Nǐ kànjiàn wǒ de yàoshi hé yǎnjìng le ma?', vi: 'Bạn có thấy chìa khóa và kính của tôi không?', en: 'Have you seen my keys and glasses?' },
        { speaker: 'B', hanzi: '在你的书包旁边，桌子上放着呢。', pinyin: 'Zài nǐ de shūbāo pángbiān, zhuōzi shàng fàngzhe ne.', vi: 'Ở cạnh cặp sách của bạn, đang đặt trên bàn kìa.', en: 'Next to your schoolbag, sitting right on the table.' },
        { speaker: 'A', hanzi: '找到了！外面下雨了，我再带把雨伞。', pinyin: 'Zhǎodào le! Wàimiàn xiàyǔ le, wǒ zài dài bǎ yǔsǎn.', vi: 'Tìm thấy rồi! Ngoài trời mưa rồi, tôi mang thêm cái ô.', en: 'Found them! It\'s raining outside, so I\'ll grab an umbrella too.' },
      ],
    },
  },
  {
    lesson: 23,
    vi: { title: 'Bài 23: 地铁 — Giao thông & Phương hướng', theme: 'Hỏi đường, nói khoảng cách với "A 离 B 远/近"' },
    en: { title: 'Lesson 23: 地铁 — Transport & Directions', theme: 'Asking directions & expressing distance with "A 离 B 远/近"' },
    grammar: [
      {
        pattern: 'Địa điểm A + 离 + Địa điểm B + 很近 / 很远',
        vi: {
          title: 'Diễn đạt khoảng cách với giới từ "离" (lí)',
          wordOrder: ['Địa điểm A', '离 (cách)', 'Địa điểm B', 'Mức độ (很近 / 很远)'],
          explanation: 'Dùng "A 离 B + 远/近" để nói A cách B bao xa (我家离地铁站很近 = nhà tôi cách ga tàu điện ngầm rất gần).',
          exMeaning: 'Nhà tôi cách ga tàu điện ngầm rất gần.',
        },
        en: {
          title: 'Expressing distance with "离" (lí)',
          wordOrder: ['Place A', '离 (from)', 'Place B', '很近 / 很远'],
          explanation: 'Use "A 离 B + far/near" to describe the distance between two places.',
          exMeaning: 'My home is very close to the subway station.',
        },
        exHanzi: '我家离地铁站很近。',
        exPinyin: 'Wǒ jiā lí dìtiězhàn hěn jìn.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Hỏi đường đến ga tàu điện ngầm',
      enTitle: 'Dialogue: Asking the way to the subway',
      lines: [
        { speaker: 'A', hanzi: '请问，地铁站离这儿远吗？', pinyin: 'Qǐngwèn, dìtiězhàn lí zhèr yuǎn ma?', vi: 'Xin hỏi ga tàu điện ngầm cách đây có xa không?', en: 'Excuse me, is the subway station far from here?' },
        { speaker: 'B', hanzi: '不远，往前走，在超市对面就是。', pinyin: 'Bù yuǎn, wǎng qián zǒu, zài chāoshì duìmiàn jiù shì.', vi: 'Không xa đâu, đi thẳng phía trước, đối diện siêu thị là tới.', en: 'Not far — walk straight ahead, it\'s right across from the supermarket.' },
        { speaker: 'A', hanzi: '太方便了，谢谢你！', pinyin: 'Tài fāngbiàn le, xièxie nǐ!', vi: 'Tiện quá, cảm ơn bạn nhiều!', en: 'So convenient, thank you!' },
      ],
    },
  },
  {
    lesson: 24,
    vi: { title: 'Bài 24: 学习 — Trường học & Học tập', theme: 'Bổ ngữ kết quả cơ bản (听懂, 写完, 学会)' },
    en: { title: 'Lesson 24: 学习 — School & Study', theme: 'Basic result complements (听懂, 写完, 学会)' },
    grammar: [
      {
        pattern: 'Động từ + 懂 / 完 / 会 / 好',
        vi: {
          title: 'Bổ ngữ kết quả sau động từ (听懂, 写完)',
          wordOrder: ['Chủ ngữ', 'Động từ chính', 'Bổ ngữ kết quả (懂 / 完)', 'Tân ngữ + 了'],
          explanation: 'Gắn trực tiếp tính từ/động từ chỉ kết quả ngay sau động từ chính: 听懂 (nghe hiểu), 写完 (viết xong), 看清楚 (nhìn rõ). Phủ định dùng "没 + V + kết quả".',
          exMeaning: 'Bạn đã làm xong bài tập về nhà chưa?',
        },
        en: {
          title: 'Result complements (听懂, 写完)',
          wordOrder: ['Subject', 'Main Verb', 'Result (懂 / 完)', 'Object + 了'],
          explanation: 'Attach a result word directly after the verb: 听懂 (listen & understand), 写完 (finish writing). Negate with 没.',
          exMeaning: 'Have you finished writing your homework?',
        },
        exHanzi: '你写完作业了吗？',
        exPinyin: 'Nǐ xiěwán zuòyè le ma?',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Ôn thi HSK 1 cùng bạn học',
      enTitle: 'Dialogue: Preparing for the HSK 1 exam',
      lines: [
        { speaker: 'A', hanzi: '下周有汉语考试，你复习好了吗？', pinyin: 'Xià zhōu yǒu Hànyǔ kǎoshì, nǐ fùxí hǎo le ma?', vi: 'Tuần sau có kỳ thi tiếng Trung, bạn ôn xong chưa?', en: 'There\'s a Chinese exam next week — have you finished reviewing?' },
        { speaker: 'B', hanzi: '生词我差不多记住了，但是还有几个句子不太明白。', pinyin: 'Shēngcí wǒ chàbuduō jìzhù le, dànshì hái yǒu jǐ ge jùzi bú tài míngbai.', vi: 'Từ mới mình nhớ gần hết rồi, nhưng còn vài câu chưa hiểu lắm.', en: 'I\'ve almost memorized the new words, though a few sentences are still unclear.' },
        { speaker: 'A', hanzi: '下午我们一起去图书馆做练习吧！', pinyin: 'Xiàwǔ wǒmen yìqǐ qù túshūguǎn zuò liànxí ba!', vi: 'Chiều chúng ta cùng ra thư viện làm bài tập nhé!', en: 'Let\'s go to the library together to practice this afternoon!' },
      ],
    },
  },
  {
    lesson: 25,
    vi: { title: 'Bài 25: 公司 — Công việc & Nghề nghiệp', theme: 'Diễn đạt hành động sắp diễn ra với "快要...了 / 就要...了"' },
    en: { title: 'Lesson 25: 公司 — Work & Career', theme: 'Imminent actions with "快要...了 / 就要...了"' },
    grammar: [
      {
        pattern: '(Thời gian) + 马上 / 就要 + Động từ + 了',
        vi: {
          title: 'Cấu trúc "sắp..." với 就要...了',
          wordOrder: ['Chủ ngữ', '马上 / 就要 (sắp)', 'Động từ', '了'],
          explanation: 'Dùng "就要...了" hoặc "马上就要...了" để diễn tả một sự việc sắp xảy ra trong thời gian rất gần (trận đấu sắp bắt đầu, sắp tan làm).',
          exMeaning: 'Cuộc họp sắp bắt đầu rồi, mọi người chuẩn bị xong chưa?',
        },
        en: {
          title: '"About to..." with 就要...了',
          wordOrder: ['Subject', '马上 / 就要', 'Verb', '了'],
          explanation: 'Use "就要...了" or "马上就要...了" to express that something is about to happen very soon.',
          exMeaning: 'The meeting is about to start — is everyone ready?',
        },
        exHanzi: '会议马上就要开始了，大家准备好了吗？',
        exPinyin: 'Huìyì mǎshàng jiù yào kāishǐ le, dàjiā zhǔnbèi hǎo le ma?',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Ở văn phòng công ty',
      enTitle: 'Dialogue: At the company office',
      lines: [
        { speaker: 'A', hanzi: '你今天几点下班？', pinyin: 'Nǐ jīntiān jǐ diǎn xiàbān?', vi: 'Hôm nay mấy giờ bạn tan làm?', en: 'What time do you get off work today?' },
        { speaker: 'B', hanzi: '下午五点开会结束，我完成工作就下班。', pinyin: 'Xiàwǔ wǔ diǎn kāihuì jiéshù, wǒ wánchéng gōngzuò jiù xiàbān.', vi: '5 giờ chiều họp xong, tôi làm xong việc là tan làm ngay.', en: 'The meeting ends at 5 p.m.; I\'ll leave once I finish my work.' },
        { speaker: 'A', hanzi: '辛苦了！大家都很努力。', pinyin: 'Xīnkǔ le! Dàjiā dōu hěn nǔlì.', vi: 'Vất vả rồi! Mọi người đều rất nỗ lực.', en: 'Great work! Everyone is working so hard.' },
      ],
    },
  },
  {
    lesson: 26,
    vi: { title: 'Bài 26: 手机 — Công nghệ & Internet', theme: 'Câu chữ "把" nhập môn (把 + Tân ngữ + Động từ + Kết quả)' },
    en: { title: 'Lesson 26: 手机 — Tech & Media', theme: 'Introductory "把" sentence structure (把 + Object + Verb + Result)' },
    grammar: [
      {
        pattern: 'Chủ ngữ + 把 + Tân ngữ + Động từ + Thành phần khác',
        vi: {
          title: 'Câu chữ "把" (bǎ) cơ bản',
          wordOrder: ['Chủ ngữ', '把', 'Tân ngữ xác định', 'Động từ', 'Kết quả (给我 / 打开)'],
          explanation: 'Câu chữ "把" nhấn mạnh việc tác động và làm thay đổi vị trí/trạng thái của một sự vật cụ thể (把照片发给我 = gửi tấm ảnh đó cho tôi).',
          exMeaning: 'Hãy gửi bức ảnh đó cho tôi nhé.',
        },
        en: {
          title: 'Basic "把" (bǎ) structure',
          wordOrder: ['Subject', '把', 'Specific Object', 'Verb', 'Result (给我 / 打开)'],
          explanation: 'The 把 sentence highlights how a specific object is handled or moved (把照片发给我 = send that photo to me).',
          exMeaning: 'Please send me that photo.',
        },
        exHanzi: '请把那张照片发给我。',
        exPinyin: 'Qǐng bǎ nà zhāng zhàopiàn fā gěi wǒ.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Học tiếng Trung qua mạng',
      enTitle: 'Dialogue: Learning Chinese online',
      lines: [
        { speaker: 'A', hanzi: '你平时怎么练习汉语？', pinyin: 'Nǐ píngshí zěnme liànxí Hànyǔ?', vi: 'Bình thường bạn luyện tiếng Trung thế nào?', en: 'How do you usually practice Chinese?' },
        { speaker: 'B', hanzi: '我经常用手机上网看中文视频，非常方便！', pinyin: 'Wǒ jīngcháng yòng shǒujī shàngwǎng kàn Zhōngwén shìpín, fēicháng fāngbiàn!', vi: 'Tôi hay dùng điện thoại lên mạng xem video tiếng Trung, rất tiện lợi!', en: 'I often go online on my phone to watch Chinese videos — super convenient!' },
        { speaker: 'A', hanzi: '请把这个学习网站发给我吧！', pinyin: 'Qǐng bǎ zhège xuéxí wǎngzhàn fā gěi wǒ ba!', vi: 'Hãy gửi trang web học này cho tôi với nhé!', en: 'Please send me this learning website!' },
      ],
    },
  },
  {
    lesson: 27,
    vi: { title: 'Bài 27: 运动 — Sở thích & Thể thao', theme: 'Bổ ngữ trình độ với "得" (hát rất hay, chạy rất nhanh)' },
    en: { title: 'Lesson 27: 运动 — Hobbies & Sports', theme: 'Degree complements with "得" (sings well, runs fast)' },
    grammar: [
      {
        pattern: 'Chủ ngữ + Động từ + 得 + 很 / 非常 + Tính từ',
        vi: {
          title: 'Đánh giá mức độ hành động với "得" (de)',
          wordOrder: ['Chủ ngữ', 'Động từ', '得', 'Phó từ (很 / 非常)', 'Tính từ'],
          explanation: 'Dùng "V + 得 + 很 + Adj" để nhận xét ai đó làm một việc gì tốt hay chưa tốt (唱歌 + 唱得很好听 = hát rất hay).',
          exMeaning: 'Cô ấy hát rất hay.',
        },
        en: {
          title: 'Degree complement with "得" (de)',
          wordOrder: ['Subject', 'Verb', '得', 'Adverb (很 / 非常)', 'Adjective'],
          explanation: 'Use "Verb + 得 + Adverb + Adj" to describe how well an action is performed (她唱得非常好听 = she sings beautifully).',
          exMeaning: 'She sings very beautifully.',
        },
        exHanzi: '她唱得非常好听。',
        exPinyin: 'Tā chàng de fēicháng hǎotīng.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Chia sẻ sở thích cuối tuần',
      enTitle: 'Dialogue: Sharing weekend hobbies',
      lines: [
        { speaker: 'A', hanzi: '你的爱好是什么？', pinyin: 'Nǐ de àihào shì shénme?', vi: 'Sở thích của bạn là gì?', en: 'What are your hobbies?' },
        { speaker: 'B', hanzi: '我喜欢听音乐、跑步，周末还常和朋友打篮球。', pinyin: 'Wǒ xǐhuan tīng yīnyuè, pǎobù, zhōumò hái cháng hé péngyou dǎ lánqiú.', vi: 'Tôi thích nghe nhạc, chạy bộ, cuối tuần còn hay chơi bóng rổ với bạn.', en: 'I like listening to music and jogging, and I often play basketball with friends on weekends.' },
        { speaker: 'A', hanzi: '真棒！下次比赛我们一起玩吧！', pinyin: 'Zhēn bàng! Xiàcì bǐsài wǒmen yìqǐ wán ba!', vi: 'Tuyệt quá! Trận tới chúng ta cùng chơi nhé!', en: 'Awesome! Let\'s play together in the next match!' },
      ],
    },
  },
  {
    lesson: 28,
    vi: { title: 'Bài 28: 天气 — Thời tiết & Thiên nhiên', theme: 'Mô tả 4 mùa, dùng "会" diễn đạt khả năng thời tiết (会下雪)' },
    en: { title: 'Lesson 28: 天气 — Weather & Nature', theme: 'Talking about the four seasons & weather predictions with "会"' },
    grammar: [
      {
        pattern: 'Thời gian / Nơi chốn + 会 + Hiện tượng thời tiết',
        vi: {
          title: 'Dự đoán thời tiết với "会" (huì — sẽ)',
          wordOrder: ['Nơi chốn / Mùa', '会 (sẽ)', 'Động từ thời tiết (下雨 / 下雪)'],
          explanation: 'Ngoài nghĩa "biết làm gì", "会" còn diễn tả khả năng một sự việc sẽ xảy ra trong tương lai hoặc theo quy luật (北京冬天会下雪).',
          exMeaning: 'Mùa đông ở Bắc Kinh sẽ có tuyết rơi.',
        },
        en: {
          title: 'Predicting weather with "会" (will / likely to)',
          wordOrder: ['Place / Season', '会 (will)', 'Weather Verb (下雨 / 下雪)'],
          explanation: 'Besides "know how to", "会" also indicates that something is likely to happen (北京冬天会下雪 = It snows in Beijing in winter).',
          exMeaning: 'It will snow in Beijing in winter.',
        },
        exHanzi: '北京冬天会下雪。',
        exPinyin: 'Běijīng dōngtiān huì xiàxuě.',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Nói về bốn mùa',
      enTitle: 'Dialogue: Talking about the seasons',
      lines: [
        { speaker: 'A', hanzi: '你最喜欢哪个季节？', pinyin: 'Nǐ zuì xǐhuan nǎge jìjié?', vi: 'Bạn thích mùa nào nhất?', en: 'Which season do you like best?' },
        { speaker: 'B', hanzi: '我喜欢秋天，天气很凉快，而且经常是晴天。', pinyin: 'Wǒ xǐhuan qiūtiān, tiānqì hěn liángkuai, érqiě jīngcháng shì qíngtiān.', vi: 'Tôi thích mùa thu, trời mát mẻ và thường nắng đẹp.', en: 'I like autumn — the weather is cool and it\'s often sunny.' },
        { speaker: 'A', hanzi: '今晚月亮真圆，星星也很多！', pinyin: 'Jīnwǎn yuèliang zhēn yuán, xīngxing yě hěn duō!', vi: 'Trăng tối nay tròn thật, sao cũng nhiều nữa!', en: 'Tonight\'s moon is so round and there are so many stars!' },
      ],
    },
  },
  {
    lesson: 29,
    vi: { title: 'Bài 29: 开心 — Cảm xúc & Tính cách', theme: 'Câu cảm thán với "真" và "太...了"' },
    en: { title: 'Lesson 29: 开心 — Emotions & Qualities', theme: 'Exclamations with "真" (really) and "太...了" (so / too)' },
    grammar: [
      {
        pattern: 'Chủ ngữ + 真 + Tính từ!  |  Chủ ngữ + 太 + Tính từ + 了!',
        vi: {
          title: 'Câu cảm thán giàu cảm xúc với "真" và "太...了"',
          wordOrder: ['Chủ ngữ', '真 / 太', 'Tính từ', '(了)!'],
          explanation: '"真 + Adj!" nhấn mạnh cảm xúc chân thật (真可爱 = đáng yêu thật!). "太 + Adj + 了!" mang sắc thái cảm thán mạnh mẽ (太开心了 = vui quá đi!).',
          exMeaning: 'Hôm nay chơi cùng bạn bè vui quá đi!',
        },
        en: {
          title: 'Expressive exclamations with "真" and "太...了"',
          wordOrder: ['Subject', '真 / 太', 'Adjective', '(了)!'],
          explanation: '"真 + Adj!" expresses genuine admiration (真可爱 = really cute!). "太 + Adj + 了!" expresses strong excitement or excess (太开心了 = so happy!).',
          exMeaning: 'Playing with friends today is so much fun!',
        },
        exHanzi: '今天和朋友一起玩太开心了！',
        exPinyin: 'Jīntiān hé péngyou yìqǐ wán tài kāixīn le!',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Động viên bạn bè',
      enTitle: 'Dialogue: Encouraging a friend',
      lines: [
        { speaker: 'A', hanzi: '别担心，这道题其实很简单。', pinyin: 'Bié dānxīn, zhè dào tí qíshí hěn jiǎndān.', vi: 'Đừng lo lắng, câu này thực ra rất đơn giản.', en: 'Don\'t worry, this question is actually very easy.' },
        { speaker: 'B', hanzi: '谢谢你！有你在我就不难过了。', pinyin: 'Xièxie nǐ! Yǒu nǐ zài wǒ jiù bù nánguò le.', vi: 'Cảm ơn bạn! Có bạn ở đây tôi không buồn nữa rồi.', en: 'Thank you! With you here, I\'m not sad anymore.' },
        { speaker: 'A', hanzi: '你学习非常认真，一定能考得很好！', pinyin: 'Nǐ xuéxí fēicháng rènzhēn, yídìng néng kǎo de hěn hǎo!', vi: 'Bạn học cực kỳ nghiêm túc, nhất định sẽ thi rất tốt!', en: 'You study very diligently — you\'ll definitely do great on the exam!' },
      ],
    },
  },
  {
    lesson: 30,
    vi: { title: 'Bài 30: 因为...所以 — Hành động & Liên từ thiết yếu', theme: 'Ghép câu nhân quả "因为...所以", tương phản "虽然...但是" và điều kiện "如果...就"' },
    en: { title: 'Lesson 30: 因为...所以 — Essential Verbs & Connectors', theme: 'Connecting clauses with 因为...所以, 虽然...但是, and 如果...就' },
    grammar: [
      {
        pattern: '因为 A，所以 B  |  虽然 A，但是 B  |  如果 A，就 B',
        vi: {
          title: '3 cặp liên từ vàng trong tiếng Trung (Bởi vì... nên / Mặc dù... nhưng / Nếu... thì)',
          wordOrder: ['因为 / 虽然 / 如果', 'Vế 1', '所以 / 但是 / 就', 'Vế 2'],
          explanation: 'Trong tiếng Trung, cặp liên từ thường đi đủ cả đôi (khác tiếng Anh không dùng chung although + but): 虽然很累，但是我很开心.',
          exMeaning: 'Mặc dù rất mệt nhưng tôi rất vui vì đã học thuộc 500 từ rồi!',
        },
        en: {
          title: '3 essential connector pairs (because...so / although...but / if...then)',
          wordOrder: ['因为 / 虽然 / 如果', 'Clause 1', '所以 / 但是 / 就', 'Clause 2'],
          explanation: 'In Chinese, connector pairs are normally used together (unlike English, 虽然 + 但是 appear in the same sentence): 虽然很累，但是我很开心.',
          exMeaning: 'Although I\'m tired, I\'m very happy because I\'ve learned 500 words!',
        },
        exHanzi: '虽然很累，但是我很开心，因为我已经学会五百个词了！',
        exPinyin: 'Suīrán hěn lèi, dànshì wǒ hěn kāixīn, yīnwèi wǒ yǐjīng xuéhuì wǔbǎi ge cí le!',
      },
    ],
    dialogue: {
      viTitle: 'Tình huống: Tổng kết 500 từ HSK 3.0',
      enTitle: 'Dialogue: Celebrating 500 HSK 3.0 words',
      lines: [
        { speaker: 'A', hanzi: '因为每天都复习，所以我已经记住五百个词了！', pinyin: 'Yīnwèi měitiān dōu fùxí, suǒyǐ wǒ yǐjīng jìzhù wǔbǎi ge cí le!', vi: 'Vì ôn tập mỗi ngày nên tôi đã nhớ được 500 từ rồi!', en: 'Because I review every day, I\'ve already memorized 500 words!' },
        { speaker: 'B', hanzi: '太厉害了！如果明天有时间，我们一起去庆祝吧。', pinyin: 'Tài lìhai le! Rúguǒ míngtiān yǒu shíjiān, wǒmen yìqǐ qù qìngzhù ba.', vi: 'Giỏi quá! Nếu ngày mai có thời gian, chúng ta cùng đi ăn mừng nhé.', en: 'Amazing! If we have time tomorrow, let\'s celebrate together.' },
        { speaker: 'A', hanzi: '好呀，虽然汉语有点难，但是真的很有趣！', pinyin: 'Hǎo ya, suīrán Hànyǔ yǒudiǎn nán, dànshì zhēnde hěn yǒuqù!', vi: 'Được nha, tuy tiếng Trung hơi khó nhưng thật sự rất thú vị!', en: 'Sure! Even though Chinese is a bit challenging, it\'s truly fun!' },
      ],
    },
  },
];

export function getExtraLessons(lang = 'vi') {
  const isEn = lang === 'en';
  return RAW_EXTRA.map((item, idx) => {
    const meta = isEn ? item.en : item.vi;
    const other1 = RAW_EXTRA[(idx + 3) % RAW_EXTRA.length];
    const other2 = RAW_EXTRA[(idx + 7) % RAW_EXTRA.length];
    const other3 = RAW_EXTRA[(idx + 11) % RAW_EXTRA.length];

    const line0 = item.dialogue.lines[0];
    const line1 = item.dialogue.lines[1] || item.dialogue.lines[0];
    const g0 = item.grammar[0];
    const gm0 = isEn ? g0.en : g0.vi;

    const listeningItems = [
      {
        id: `L${item.lesson}-1`,
        audioHanzi: g0.exHanzi,
        audioPinyin: g0.exPinyin,
        audioMeaning: gm0.exMeaning,
        question: isEn
          ? 'Listen to the sentence and choose the matching meaning:'
          : 'Nghe câu tiếng Trung sau và chọn nghĩa tiếng Việt đúng:',
        options: [
          gm0.exMeaning,
          isEn ? other1.grammar[0].en.exMeaning : other1.grammar[0].vi.exMeaning,
          isEn ? other2.grammar[0].en.exMeaning : other2.grammar[0].vi.exMeaning,
          isEn ? other3.grammar[0].en.exMeaning : other3.grammar[0].vi.exMeaning,
        ],
        correctIndex: 0,
        explanation: `${g0.exHanzi} (${g0.exPinyin}) — ${gm0.exMeaning}`,
      },
      {
        id: `L${item.lesson}-2`,
        audioHanzi: `${line0.hanzi} ${line1.hanzi}`,
        audioPinyin: `${line0.pinyin} ${line1.pinyin}`,
        audioMeaning: isEn ? `${line0.en} ${line1.en}` : `${line0.vi} ${line1.vi}`,
        question: isEn
          ? 'Listen to the short dialogue. What is speaker B saying?'
          : 'Nghe đoạn hội thoại ngắn. Người B đang nói nội dung gì?',
        options: [
          isEn ? other1.dialogue.lines[1].en : other1.dialogue.lines[1].vi,
          isEn ? line1.en : line1.vi,
          isEn ? other2.dialogue.lines[1].en : other2.dialogue.lines[1].vi,
          isEn ? other3.dialogue.lines[1].en : other3.dialogue.lines[1].vi,
        ],
        correctIndex: 1,
        explanation: `${line1.hanzi} (${line1.pinyin}) — ${isEn ? line1.en : line1.vi}`,
      },
    ];

    return {
      lesson: item.lesson,
      title: meta.title,
      theme: meta.theme,
      grammar: item.grammar.map((g) => {
        const gm = isEn ? g.en : g.vi;
        return {
          title: gm.title,
          pattern: g.pattern,
          wordOrder: gm.wordOrder,
          explanation: gm.explanation,
          example: {
            hanzi: g.exHanzi,
            pinyin: g.exPinyin,
            meaning: gm.exMeaning,
          },
        };
      }),
      dialogues: [
        {
          title: isEn ? item.dialogue.enTitle : item.dialogue.viTitle,
          lines: item.dialogue.lines.map((l) => ({
            speaker: l.speaker,
            hanzi: l.hanzi,
            pinyin: l.pinyin,
            meaning: isEn ? l.en : l.vi,
          })),
        },
      ],
      listeningItems,
    };
  });
}

import { HSK1_LESSONS_EN } from './hsk1LessonsEn';
import { getExtraLessons } from './hsk30LessonsExtra';

export const HSK1_LESSONS = [
  {
    lesson: 1,
    title: 'Bài 1: 你好 — Xin chào',
    theme: 'Chào hỏi, xin lỗi, cảm ơn & câu lịch sự cơ bản',
    grammar: [
      {
        title: 'Câu chào hỏi & phép lịch sự',
        pattern: 'Đối tượng + 你好 / 谢谢 / 对不起 / 再见',
        wordOrder: ['Đối tượng (tùy chọn)', 'Lời chào / Cảm ơn / Xin lỗi'],
        explanation:
          'Khi chào, cảm ơn hoặc xin lỗi người cụ thể, đặt tên hoặc đại từ nhân xưng trước hoặc sau cụm từ lịch sự. Đáp lại "谢谢" dùng "不客气", đáp lại "对不起" dùng "没关系".',
        example: {
          hanzi: '你好！谢谢你。',
          pinyin: 'Nǐ hǎo! Xièxie nǐ.',
          meaning: 'Xin chào! Cảm ơn bạn.',
        },
      },
      {
        title: 'Câu cầu khiến lịch sự với "请" và phủ định "不"',
        pattern: '请 + Động từ  |  Chủ ngữ + 不 + Động từ / Tính từ',
        wordOrder: ['请 (Mời / Xin)', 'Động từ', 'Tân ngữ'],
        explanation:
          '"请" (qǐng) đứng đầu câu để mời hoặc đề nghị một cách lịch sự. Phó từ phủ định "不" (bù) đặt trước động từ hoặc tính từ; khi đứng trước thanh 4 (như 是, 客), "不" đổi thành thanh 2 (bú).',
        example: {
          hanzi: '请坐，不客气。',
          pinyin: 'Qǐng zuò, bú kèqi.',
          meaning: 'Mời ngồi, đừng khách sáo.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Chào hỏi & cảm ơn',
        lines: [
          { speaker: 'A', hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Xin chào!' },
          { speaker: 'B', hanzi: '你好！请坐。', pinyin: 'Nǐ hǎo! Qǐng zuò.', meaning: 'Xin chào! Mời ngồi.' },
          { speaker: 'A', hanzi: '谢谢你！', pinyin: 'Xièxie nǐ!', meaning: 'Cảm ơn bạn!' },
          { speaker: 'B', hanzi: '不客气！', pinyin: 'Bú kèqi!', meaning: 'Không có gì!' },
        ],
      },
      {
        title: 'Tình huống 2: Xin lỗi & tạm biệt',
        lines: [
          { speaker: 'A', hanzi: '对不起！', pinyin: 'Duìbuqǐ!', meaning: 'Xin lỗi!' },
          { speaker: 'B', hanzi: '没关系。', pinyin: 'Méi guānxi.', meaning: 'Không sao đâu.' },
          { speaker: 'A', hanzi: '再见！', pinyin: 'Zàijiàn!', meaning: 'Tạm biệt!' },
          { speaker: 'B', hanzi: '再见！', pinyin: 'Zàijiàn!', meaning: 'Tạm biệt!' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L1-1',
        audioHanzi: '对不起！— 没关系。',
        audioPinyin: 'Duìbuqǐ! — Méi guānxi.',
        audioMeaning: 'Xin lỗi! — Không sao đâu.',
        question: 'Người B đã phản hồi như thế nào?',
        options: ['Không sao đâu', 'Đừng khách sáo', 'Tạm biệt', 'Mời ngồi'],
        correctIndex: 0,
        explanation:
          '"没关系" (méi guānxi) là câu đáp chuẩn cho lời xin lỗi "对不起" (duìbuqǐ), nghĩa là "Không sao đâu".',
      },
      {
        id: 'L1-2',
        audioHanzi: '谢谢你！— 不客气，再见！',
        audioPinyin: 'Xièxie nǐ! — Bú kèqi, zàijiàn!',
        audioMeaning: 'Cảm ơn bạn! — Không có gì, tạm biệt!',
        question: 'Người A vừa nói điều gì với người B?',
        options: ['Xin lỗi', 'Mời uống trà', 'Cảm ơn', 'Hỏi thăm sức khỏe'],
        correctIndex: 2,
        explanation:
          '"谢谢你" (xièxie nǐ) nghĩa là "Cảm ơn bạn", và người B đáp lại bằng "不客气" (không có gì) rồi chào tạm biệt.',
      },
    ],
  },
  {
    lesson: 2,
    title: 'Bài 2: 你叫什么名字 — Bạn tên là gì',
    theme: 'Hỏi tên, giới thiệu nghề nghiệp & câu nghi vấn "吗"',
    grammar: [
      {
        title: 'Câu hỏi với đại từ nghi vấn "什么"',
        pattern: 'Chủ ngữ + 叫 + 什么 (+ 名字)？',
        wordOrder: ['Chủ ngữ', 'Động từ (叫 / 是)', '什么 + Danh từ'],
        explanation:
          'Trong tiếng Trung, đại từ nghi vấn "什么" (shénme - cái gì) giữ nguyên vị trí của thành phần cần hỏi, không đảo lên đầu câu như tiếng Anh.',
        example: {
          hanzi: '你叫什么名字？我叫大卫。',
          pinyin: 'Nǐ jiào shénme míngzi? Wǒ jiào Dàwèi.',
          meaning: 'Bạn tên là gì? Tôi tên là David.',
        },
      },
      {
        title: 'Câu phán đoán với "是" và câu hỏi "吗"',
        pattern: 'Chủ ngữ + 是 / 不是 + Danh từ (+ 吗)？',
        wordOrder: ['Chủ ngữ', '是 / 不是', 'Danh từ', '吗 (nếu hỏi)'],
        explanation:
          '"是" (shì - là) nối chủ ngữ với danh từ chỉ nghề nghiệp, quốc tịch. Thêm "吗" (ma) vào cuối câu trần thuật để tạo thành câu hỏi Có/Không.',
        example: {
          hanzi: '你是老师吗？我不是老师，我是学生。',
          pinyin: 'Nǐ shì lǎoshī ma? Wǒ bú shì lǎoshī, wǒ shì xuésheng.',
          meaning: 'Bạn là giáo viên phải không? Tôi không phải giáo viên, tôi là học sinh.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Làm quen & hỏi tên',
        lines: [
          { speaker: 'A', hanzi: '你好！你叫什么名字？', pinyin: 'Nǐ hǎo! Nǐ jiào shénme míngzi?', meaning: 'Xin chào! Bạn tên là gì?' },
          { speaker: 'B', hanzi: '你好！我叫李明。你呢？', pinyin: 'Nǐ hǎo! Wǒ jiào Lǐ Míng. Nǐ ne?', meaning: 'Xin chào! Tôi tên là Lý Minh. Còn bạn?' },
          { speaker: 'A', hanzi: '我叫小明。', pinyin: 'Wǒ jiào Xiǎomíng.', meaning: 'Tôi tên là Tiểu Minh.' },
        ],
      },
      {
        title: 'Tình huống 2: Hỏi nghề nghiệp & quốc tịch',
        lines: [
          { speaker: 'A', hanzi: '你是老师吗？', pinyin: 'Nǐ shì lǎoshī ma?', meaning: 'Bạn là giáo viên à?' },
          { speaker: 'B', hanzi: '我不是老师，我是学生。', pinyin: 'Wǒ bú shì lǎoshī, wǒ shì xuésheng.', meaning: 'Tôi không phải giáo viên, tôi là học sinh.' },
          { speaker: 'A', hanzi: '你是中国人吗？', pinyin: 'Nǐ shì Zhōngguó rén ma?', meaning: 'Bạn là người Trung Quốc phải không?' },
          { speaker: 'B', hanzi: '是，我是中国人。', pinyin: 'Shì, wǒ shì Zhōngguó rén.', meaning: 'Đúng vậy, tôi là người Trung Quốc.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L2-1',
        audioHanzi: '你叫什么名字？— 我叫王小明，我是学生。',
        audioPinyin: 'Nǐ jiào shénme míngzi? — Wǒ jiào Wáng Xiǎomíng, wǒ shì xuésheng.',
        audioMeaning: 'Bạn tên là gì? — Tôi tên là Vương Tiểu Minh, tôi là học sinh.',
        question: 'Người B làm nghề gì?',
        options: ['Giáo viên', 'Học sinh', 'Bác sĩ', 'Nhân viên cửa hàng'],
        correctIndex: 1,
        explanation: '"我是学生" (wǒ shì xuésheng) nghĩa là "Tôi là học sinh".',
      },
      {
        id: 'L2-2',
        audioHanzi: '你是老师吗？— 不是，我是中国人，不是老师。',
        audioPinyin: 'Nǐ shì lǎoshī ma? — Bú shì, wǒ shì Zhōngguó rén, bú shì lǎoshī.',
        audioMeaning: 'Bạn là giáo viên à? — Không phải, tôi là người Trung Quốc, không phải giáo viên.',
        question: 'Câu nào đúng về người B?',
        options: [
          'Người B là giáo viên tiếng Trung',
          'Người B không phải người Trung Quốc',
          'Người B không phải giáo viên',
          'Người B tên là Vương',
        ],
        correctIndex: 2,
        explanation: 'Người B trả lời rõ "不是，我是中国人，不是老师" (Không phải giáo viên).',
      },
    ],
  },
  {
    lesson: 3,
    title: 'Bài 3: 她是我的汉语老师 — Cô ấy là giáo viên tiếng Trung của tôi',
    theme: 'Giới thiệu người khác, sở hữu "的" & câu hỏi "谁 / 哪 / 呢"',
    grammar: [
      {
        title: 'Trợ từ kết cấu "的" biểu thị sở hữu',
        pattern: 'Định ngữ (Người / Vật) + 的 + Danh từ trung tâm',
        wordOrder: ['Chủ sở hữu', '的 (của)', 'Danh từ chính'],
        explanation:
          '"的" (de) đặt giữa định ngữ và danh từ chính (ngược thứ tự so với tiếng Việt: "bạn của tôi" → "我的朋友"). Với quan hệ thân thiết (gia đình, bạn bè), có thể lược bỏ "的".',
        example: {
          hanzi: '她是我的汉语老师。',
          pinyin: 'Tā shì wǒ de Hànyǔ lǎoshī.',
          meaning: 'Cô ấy là giáo viên tiếng Trung của tôi.',
        },
      },
      {
        title: 'Câu hỏi với "谁", "哪" và trợ từ "呢"',
        pattern: 'Chủ ngữ + 是 + 谁 / 哪国人？  |  Danh từ / Đại từ + 呢？',
        wordOrder: ['Chủ ngữ', '是', '谁 (ai) / 哪国人 (người nước nào)'],
        explanation:
          '"谁" (shéi) hỏi "ai", "哪" (nǎ) hỏi "nào" (như 哪国人 - người nước nào). "呢" (ne) đặt cuối câu để hỏi lại dựa trên ngữ cảnh ("Còn ... thì sao?").',
        example: {
          hanzi: '我是学生，你呢？他是谁？',
          pinyin: 'Wǒ shì xuésheng, nǐ ne? Tā shì shéi?',
          meaning: 'Tôi là học sinh, còn bạn thì sao? Anh ấy là ai?',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Hỏi về giáo viên & bạn học',
        lines: [
          { speaker: 'A', hanzi: '她是谁？', pinyin: 'Tā shì shéi?', meaning: 'Cô ấy là ai?' },
          { speaker: 'B', hanzi: '她是我的汉语老师。', pinyin: 'Tā shì wǒ de Hànyǔ lǎoshī.', meaning: 'Cô ấy là giáo viên tiếng Trung của tôi.' },
          { speaker: 'A', hanzi: '他呢？他也是老师吗？', pinyin: 'Tā ne? Tā yě shì lǎoshī ma?', meaning: 'Còn anh ấy? Anh ấy cũng là giáo viên à?' },
          { speaker: 'B', hanzi: '不是，他是我的同学。', pinyin: 'Bú shì, tā shì wǒ de tóngxué.', meaning: 'Không phải, anh ấy là bạn học của tôi.' },
        ],
      },
      {
        title: 'Tình huống 2: Hỏi quốc tịch & bạn bè',
        lines: [
          { speaker: 'A', hanzi: '你是哪国人？', pinyin: 'Nǐ shì nǎ guó rén?', meaning: 'Bạn là người nước nào?' },
          { speaker: 'B', hanzi: '我是中国人。我们是好朋友。', pinyin: 'Wǒ shì Zhōngguó rén. Wǒmen shì hǎo péngyou.', meaning: 'Tôi là người Trung Quốc. Chúng tôi là bạn tốt.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L3-1',
        audioHanzi: '他是谁？— 他不是我的老师，他是我的同学。',
        audioPinyin: 'Tā shì shéi? — Tā bú shì wǒ de lǎoshī, tā shì wǒ de tóngxué.',
        audioMeaning: 'Anh ấy là ai? — Anh ấy không phải giáo viên của tôi, anh ấy là bạn học của tôi.',
        question: 'Mối quan hệ giữa người B và anh ấy là gì?',
        options: ['Giáo viên', 'Bạn học', 'Bố con', 'Bác sĩ'],
        correctIndex: 1,
        explanation: '"同学" (tóngxué) nghĩa là "bạn học".',
      },
      {
        id: 'L3-2',
        audioHanzi: '她是我的汉语老师，她是中国人。',
        audioPinyin: 'Tā shì wǒ de Hànyǔ lǎoshī, tā shì Zhōngguó rén.',
        audioMeaning: 'Cô ấy là giáo viên tiếng Trung của tôi, cô ấy là người Trung Quốc.',
        question: 'Cô ấy dạy môn gì?',
        options: ['Tiếng Trung', 'Tiếng Anh', 'Nấu ăn', 'Âm nhạc'],
        correctIndex: 0,
        explanation: '"汉语老师" (Hànyǔ lǎoshī) nghĩa là "giáo viên tiếng Trung".',
      },
    ],
  },
  {
    lesson: 4,
    title: 'Bài 4: 你家有几口人 — Nhà bạn có mấy người',
    theme: 'Gia đình, sở hữu "有", số lượng "几" & trợ từ "了"',
    grammar: [
      {
        title: 'Câu chữ "有" và câu hỏi số lượng với "几"',
        pattern: 'Nơi chốn / Người + 有 + Số từ + Lượng từ + Danh từ',
        wordOrder: ['Chủ ngữ (我家)', '有 (có)', 'Số từ / 几', 'Lượng từ (口)', 'Danh từ (人)'],
        explanation:
          '"有" (yǒu) nghĩa là "có". "几" (jǐ) dùng để hỏi số lượng nhỏ (thường dưới 10) và bắt buộc có lượng từ đi kèm. "口" (kǒu) là lượng từ chuyên dùng cho thành viên trong gia đình.',
        example: {
          hanzi: '你家有几口人？我家有四口人。',
          pinyin: 'Nǐ jiā yǒu jǐ kǒu rén? Wǒ jiā yǒu sì kǒu rén.',
          meaning: 'Nhà bạn có mấy người? Nhà tôi có bốn người.',
        },
      },
      {
        title: 'Trợ từ ngữ khí "了" chỉ sự thay đổi (tuổi tác)',
        pattern: 'Chủ ngữ + Số từ + 岁 + 了',
        wordOrder: ['Chủ ngữ', 'Số tuổi', '岁 (tuổi)', '了 (rồi)'],
        explanation:
          '"了" (le) đặt cuối câu biểu thị trạng thái mới hoặc sự thay đổi theo thời gian, rất thường dùng khi nói tuổi tác.',
        example: {
          hanzi: '她女儿今年十岁了。',
          pinyin: 'Tā nǚ\'ér jīnnián shí suì le.',
          meaning: 'Con gái cô ấy năm nay mười tuổi rồi.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Hỏi số người trong gia đình',
        lines: [
          { speaker: 'A', hanzi: '你家有几口人？', pinyin: 'Nǐ jiā yǒu jǐ kǒu rén?', meaning: 'Nhà bạn có mấy người?' },
          { speaker: 'B', hanzi: '我家有三口人：爸爸、妈妈和我。', pinyin: 'Wǒ jiā yǒu sān kǒu rén: bàba, māma hé wǒ.', meaning: 'Nhà tôi có ba người: bố, mẹ và tôi.' },
        ],
      },
      {
        title: 'Tình huống 2: Hỏi tuổi con cái',
        lines: [
          { speaker: 'A', hanzi: '你的女儿几岁了？', pinyin: 'Nǐ de nǚ\'ér jǐ suì le?', meaning: 'Con gái bạn mấy tuổi rồi?' },
          { speaker: 'B', hanzi: '她今年五岁了。', pinyin: 'Tā jīnnián wǔ suì le.', meaning: 'Cháu năm nay năm tuổi rồi.' },
          { speaker: 'A', hanzi: '你的儿子呢？', pinyin: 'Nǐ de érzi ne?', meaning: 'Còn con trai bạn?' },
          { speaker: 'B', hanzi: '我儿子八岁了。', pinyin: 'Wǒ érzi bā suì le.', meaning: 'Con trai tôi tám tuổi rồi.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L4-1',
        audioHanzi: '你家有几口人？— 我家有四口人：爸爸、妈妈、女儿和儿子。',
        audioPinyin: 'Nǐ jiā yǒu jǐ kǒu rén? — Wǒ jiā yǒu sì kǒu rén: bàba, māma, nǚ\'ér hé érzi.',
        audioMeaning: 'Nhà bạn có mấy người? — Nhà tôi có bốn người: bố, mẹ, con gái và con trai.',
        question: 'Gia đình người B có bao nhiêu người?',
        options: ['3 người', '4 người', '5 người', '6 người'],
        correctIndex: 1,
        explanation: '"四口人" (sì kǒu rén) nghĩa là "bốn người".',
      },
      {
        id: 'L4-2',
        audioHanzi: '王老师的女儿几岁了？— 她女儿今年六岁了。',
        audioPinyin: 'Wáng lǎoshī de nǚ\'ér jǐ suì le? — Tā nǚ\'ér jīnnián liù suì le.',
        audioMeaning: 'Con gái thầy Vương mấy tuổi rồi? — Con gái thầy ấy năm nay 6 tuổi rồi.',
        question: 'Con gái thầy Vương năm nay bao nhiêu tuổi?',
        options: ['4 tuổi', '5 tuổi', '6 tuổi', '8 tuổi'],
        correctIndex: 2,
        explanation: '"六岁了" (liù suì le) nghĩa là "6 tuổi rồi".',
      },
    ],
  },
  {
    lesson: 5,
    title: 'Bài 5: 她今年多大 — Năm nay cô ấy bao nhiêu tuổi',
    theme: 'Hỏi tuổi với "多大" & số đếm cơ bản 1–7',
    grammar: [
      {
        title: 'Hỏi tuổi với "多大" và "几岁"',
        pattern: 'Chủ ngữ + (今年) + 多大 (了)？',
        wordOrder: ['Chủ ngữ', 'Thời gian (今年)', '多大 (bao nhiêu tuổi)', '了 (tùy chọn)'],
        explanation:
          '"几岁" thường dùng cho trẻ em dưới 10 tuổi, còn "多大" (duō dà) dùng phổ biến để hỏi tuổi thanh thiếu niên và người lớn. Khi trả lời tuổi không cần dùng "是".',
        example: {
          hanzi: '你今年多大？我今年二十三岁。',
          pinyin: 'Nǐ jīnnián duō dà? Wǒ jīnnián èrshísān suì.',
          meaning: 'Năm nay bạn bao nhiêu tuổi? Năm nay tôi 23 tuổi.',
        },
      },
      {
        title: 'Quy tắc ghép số đếm cơ bản (1–7 & hàng chục)',
        pattern: '一、二、三、四、五、六、七  |  Số hàng chục + 十 + Số hàng đơn vị',
        wordOrder: ['Hàng chục (二)', '十 (mười)', 'Hàng đơn vị (五)'],
        explanation:
          'Số tiếng Trung ghép rất logic: 11–19 là "十 + số" (十三 = 13), 20–99 là "số + 十 + số" (二十五 = 25). Khi nói tuổi hoặc số lượng, đặt trực tiếp trước danh từ/đơn vị.',
        example: {
          hanzi: '我爸爸今年五十四岁。',
          pinyin: 'Wǒ bàba jīnnián wǔshísì suì.',
          meaning: 'Bố tôi năm nay 54 tuổi.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Hỏi tuổi giáo viên',
        lines: [
          { speaker: 'A', hanzi: '李老师今年多大了？', pinyin: 'Lǐ lǎoshī jīnnián duō dà le?', meaning: 'Cô Lý năm nay bao nhiêu tuổi rồi?' },
          { speaker: 'B', hanzi: '她今年三十六岁了。', pinyin: 'Tā jīnnián sānshíliù suì le.', meaning: 'Cô ấy năm nay 36 tuổi rồi.' },
          { speaker: 'A', hanzi: '她的女儿呢？', pinyin: 'Tā de nǚ\'ér ne?', meaning: 'Còn con gái cô ấy?' },
          { speaker: 'B', hanzi: '她女儿今年七岁。', pinyin: 'Tā nǚ\'ér jīnnián qī suì.', meaning: 'Con gái cô ấy năm nay 7 tuổi.' },
        ],
      },
      {
        title: 'Tình huống 2: Hỏi tuổi bạn học',
        lines: [
          { speaker: 'A', hanzi: '你今年多大？', pinyin: 'Nǐ jīnnián duō dà?', meaning: 'Năm nay bạn bao nhiêu tuổi?' },
          { speaker: 'B', hanzi: '我今年二十一岁。你呢？', pinyin: 'Wǒ jīnnián èrshíyī suì. Nǐ ne?', meaning: 'Năm nay tôi 21 tuổi. Còn bạn?' },
          { speaker: 'A', hanzi: '我今年二十二岁。', pinyin: 'Wǒ jīnnián èrshí\'èr suì.', meaning: 'Năm nay tôi 22 tuổi.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L5-1',
        audioHanzi: '你今年多大？— 我今年二十五岁，我妹妹今年十七岁。',
        audioPinyin: 'Nǐ jīnnián duō dà? — Wǒ jīnnián èrshíwǔ suì, wǒ mèimei jīnnián shíqī suì.',
        audioMeaning: 'Năm nay bạn bao nhiêu tuổi? — Năm nay tôi 25 tuổi, em gái tôi 17 tuổi.',
        question: 'Người B năm nay bao nhiêu tuổi?',
        options: ['17 tuổi', '23 tuổi', '25 tuổi', '27 tuổi'],
        correctIndex: 2,
        explanation: '"二十五岁" (èrshíwǔ suì) nghĩa là "25 tuổi".',
      },
      {
        id: 'L5-2',
        audioHanzi: '张老师今年四十三岁，他儿子今年十四岁。',
        audioPinyin: 'Zhāng lǎoshī jīnnián sìshísān suì, tā érzi jīnnián shísì suì.',
        audioMeaning: 'Thầy Trương năm nay 43 tuổi, con trai thầy ấy năm nay 14 tuổi.',
        question: 'Con trai thầy Trương bao nhiêu tuổi?',
        options: ['14 tuổi', '34 tuổi', '41 tuổi', '43 tuổi'],
        correctIndex: 0,
        explanation: '"他儿子今年十四岁" (tā érzi jīnnián shísì suì) nghĩa là con trai thầy ấy 14 tuổi.',
      },
    ],
  },
  {
    lesson: 6,
    title: 'Bài 6: 我会说汉语 — Tôi biết nói tiếng Trung',
    theme: 'Số đếm 8–10, động từ năng nguyện "会" & vị ngữ tính từ "很"',
    grammar: [
      {
        title: 'Động từ năng nguyện "会" (biết làm qua học tập)',
        pattern: 'Chủ ngữ + 会 / 不会 + Động từ + Tân ngữ',
        wordOrder: ['Chủ ngữ', '会 / 不会', 'Động từ (说 / 做 / 写)', 'Tân ngữ'],
        explanation:
          '"会" (huì) diễn tả kỹ năng có được nhờ học tập hoặc rèn luyện (như nói ngoại ngữ, viết chữ Hán, nấu ăn). Phủ định dùng "不会" (bú huì).',
        example: {
          hanzi: '我会说汉语，但是不会写汉字。',
          pinyin: 'Wǒ huì shuō Hànyǔ, dànshì bú huì xiě Hànzì.',
          meaning: 'Tôi biết nói tiếng Trung, nhưng không biết viết chữ Hán.',
        },
      },
      {
        title: 'Câu vị ngữ tính từ với phó từ "很"',
        pattern: 'Chủ ngữ + 很 + Tính từ',
        wordOrder: ['Chủ ngữ', '很 (rất)', 'Tính từ (好吃 / 好 / 大)'],
        explanation:
          'Trong tiếng Trung không dùng "是" trước tính từ (sai: 中国菜是好吃). Thay vào đó dùng phó từ chỉ mức độ như "很" (hěn) trước tính từ để câu tự nhiên.',
        example: {
          hanzi: '中国菜很好吃。',
          pinyin: 'Zhōngguó cài hěn hǎochī.',
          meaning: 'Món ăn Trung Quốc rất ngon.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Nói và viết tiếng Trung',
        lines: [
          { speaker: 'A', hanzi: '你会说汉语吗？', pinyin: 'Nǐ huì shuō Hànyǔ ma?', meaning: 'Bạn biết nói tiếng Trung không?' },
          { speaker: 'B', hanzi: '我会说汉语。', pinyin: 'Wǒ huì shuō Hànyǔ.', meaning: 'Tôi biết nói tiếng Trung.' },
          { speaker: 'A', hanzi: '你会写汉字吗？', pinyin: 'Nǐ huì xiě Hànzì ma?', meaning: 'Bạn biết viết chữ Hán không?' },
          { speaker: 'B', hanzi: '我会写，但是写得不多。', pinyin: 'Wǒ huì xiě, dànshì xiě de bù duō.', meaning: 'Tôi biết viết, nhưng viết chưa được nhiều.' },
        ],
      },
      {
        title: 'Tình huống 2: Nấu món ăn Trung Quốc',
        lines: [
          { speaker: 'A', hanzi: '中国菜好吃吗？', pinyin: 'Zhōngguó cài hǎochī ma?', meaning: 'Món Trung Quốc có ngon không?' },
          { speaker: 'B', hanzi: '中国菜很好吃！', pinyin: 'Zhōngguó cài hěn hǎochī!', meaning: 'Món Trung Quốc rất ngon!' },
          { speaker: 'A', hanzi: '你会做中国菜吗？', pinyin: 'Nǐ huì zuò Zhōngguó cài ma?', meaning: 'Bạn biết nấu món Trung Quốc không?' },
          { speaker: 'B', hanzi: '我不会做，我妈妈会做。', pinyin: 'Wǒ bú huì zuò, wǒ māma huì zuò.', meaning: 'Tôi không biết nấu, mẹ tôi biết nấu.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L6-1',
        audioHanzi: '你会做中国菜吗？— 我不会做，但是我妈妈很会做。',
        audioPinyin: 'Nǐ huì zuò Zhōngguó cài ma? — Wǒ bú huì zuò, dànshì wǒ māma hěn huì zuò.',
        audioMeaning: 'Bạn biết nấu món Trung Quốc không? — Tôi không biết nấu, nhưng mẹ tôi nấu rất giỏi.',
        question: 'Ai biết nấu món ăn Trung Quốc?',
        options: ['Người A', 'Người B', 'Mẹ của người B', 'Không ai biết nấu'],
        correctIndex: 2,
        explanation: 'Người B nói "我不会做，但是我妈妈很会做" (Tôi không biết, nhưng mẹ tôi rất biết nấu).',
      },
      {
        id: 'L6-2',
        audioHanzi: '我会说汉语，也会写汉字。',
        audioPinyin: 'Wǒ huì shuō Hànyǔ, yě huì xiě Hànzì.',
        audioMeaning: 'Tôi biết nói tiếng Trung, cũng biết viết chữ Hán.',
        question: 'Người nói có thể làm được điều gì?',
        options: [
          'Chỉ biết nói tiếng Trung',
          'Chỉ biết viết chữ Hán',
          'Không biết nói cũng không biết viết',
          'Vừa biết nói tiếng Trung vừa biết viết chữ Hán',
        ],
        correctIndex: 3,
        explanation: '"会说汉语，也会写汉字" nghĩa là vừa biết nói tiếng Trung vừa biết viết chữ Hán.',
      },
    ],
  },
  {
    lesson: 7,
    title: 'Bài 7: 今天几号 — Hôm nay ngày mấy',
    theme: 'Cách hỏi "怎么", ngày tháng, thứ trong tuần & động từ "去"',
    grammar: [
      {
        title: 'Cách nói ngày, tháng và thứ trong tuần',
        pattern: 'Tháng (X月) + Ngày (Y号) + Thứ (星期Z)',
        wordOrder: ['Thời gian (今天)', 'Tháng (九月)', 'Ngày (一号)', 'Thứ (星期三)'],
        explanation:
          'Tiếng Trung xếp thời gian từ lớn đến nhỏ: Năm → Tháng (月) → Ngày (号/日) → Thứ (星期一 đến 星期六; Chủ nhật là 星期天 hoặc 星期日).',
        example: {
          hanzi: '今天九月一号，星期三。',
          pinyin: 'Jīntiān jiǔ yuè yī hào, xīngqīsān.',
          meaning: 'Hôm nay là thứ Tư, ngày 1 tháng 9.',
        },
      },
      {
        title: 'Đại từ nghi vấn "怎么" hỏi phương thức',
        pattern: 'Chủ ngữ / Tân ngữ + 怎么 + Động từ？',
        wordOrder: ['Đối tượng (这个字)', '怎么 (như thế nào)', 'Động từ (读 / 写)'],
        explanation:
          '"怎么" (zěnme) đặt ngay trước động từ để hỏi cách thức thực hiện một hành động (đọc thế nào, viết thế nào, đi thế nào).',
        example: {
          hanzi: '这个汉字怎么读？怎么写？',
          pinyin: 'Zhège Hànzì zěnme dú? Zěnme xiě?',
          meaning: 'Chữ Hán này đọc thế nào? Viết thế nào?',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Hỏi ngày tháng & thứ',
        lines: [
          { speaker: 'A', hanzi: '请问，今天几月几号？', pinyin: 'Qǐngwèn, jīntiān jǐ yuè jǐ hào?', meaning: 'Xin hỏi, hôm nay là ngày mấy tháng mấy?' },
          { speaker: 'B', hanzi: '今天九月一号。', pinyin: 'Jīntiān jiǔ yuè yī hào.', meaning: 'Hôm nay là ngày 1 tháng 9.' },
          { speaker: 'A', hanzi: '今天星期几？', pinyin: 'Jīntiān xīngqī jǐ?', meaning: 'Hôm nay là thứ mấy?' },
          { speaker: 'B', hanzi: '今天星期三。', pinyin: 'Jīntiān xīngqīsān.', meaning: 'Hôm nay là thứ Tư.' },
        ],
      },
      {
        title: 'Tình huống 2: Hỏi cách đọc chữ & kế hoạch ngày mai',
        lines: [
          { speaker: 'A', hanzi: '老师，这个字怎么读？', pinyin: 'Lǎoshī, zhège zì zěnme dú?', meaning: 'Thầy ơi, chữ này đọc như thế nào ạ?' },
          { speaker: 'B', hanzi: '这个字读 "qù"。你明天去哪儿？', pinyin: 'Zhège zì dú "qù". Nǐ míngtiān qù nǎr?', meaning: 'Chữ này đọc là "qù". Ngày mai bạn đi đâu?' },
          { speaker: 'A', hanzi: '明天我去学校。', pinyin: 'Míngtiān wǒ qù xuéxiào.', meaning: 'Ngày mai tôi đi đến trường.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L7-1',
        audioHanzi: '今天星期三，明天星期四，昨天是星期二。',
        audioPinyin: 'Jīntiān xīngqīsān, míngtiān xīngqīsì, zuótiān shì xīngqī\'èr.',
        audioMeaning: 'Hôm nay là thứ Tư, ngày mai là thứ Năm, hôm qua là thứ Ba.',
        question: 'Ngày mai là thứ mấy?',
        options: ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm'],
        correctIndex: 3,
        explanation: '"明天星期四" (míngtiān xīngqīsì) nghĩa là "Ngày mai là thứ Năm".',
      },
      {
        id: 'L7-2',
        audioHanzi: '请问，这个汉字怎么读？— 这个字读 "yī"。',
        audioPinyin: 'Qǐngwèn, zhège Hànzì zěnme dú? — Zhège zì dú "yī".',
        audioMeaning: 'Xin hỏi, chữ Hán này đọc thế nào? — Chữ này đọc là "yī".',
        question: 'Người A đang hỏi điều gì?',
        options: ['Cách đọc chữ Hán', 'Cách nấu ăn', 'Hôm nay là thứ mấy', 'Đường đi đến trường'],
        correctIndex: 0,
        explanation: '"怎么读" (zěnme dú) dùng để hỏi cách đọc của một chữ.',
      },
    ],
  },
  {
    lesson: 8,
    title: 'Bài 8: 我想喝茶 — Tôi muốn uống trà',
    theme: 'Động từ năng nguyện "想", ăn uống & lịch trình buổi chiều',
    grammar: [
      {
        title: 'Diễn tả mong muốn với "想"',
        pattern: 'Chủ ngữ + 想 / 不想 + Động từ + Tân ngữ',
        wordOrder: ['Chủ ngữ', '想 (muốn)', 'Động từ (喝 / 吃 / 去)', 'Tân ngữ'],
        explanation:
          '"想" (xiǎng) đặt trước động từ để diễn đạt ý muốn hoặc dự định làm gì đó. Phủ định là "不想" (bù xiǎng - không muốn).',
        example: {
          hanzi: '我想喝茶，我想吃米饭。',
          pinyin: 'Wǒ xiǎng hē chá, wǒ xiǎng chī mǐfàn.',
          meaning: 'Tôi muốn uống trà, tôi muốn ăn cơm.',
        },
      },
      {
        title: 'Câu liên động: "去 + Địa điểm + Làm gì"',
        pattern: 'Chủ ngữ + (Thời gian) + 去 + Địa điểm + Động từ + Tân ngữ',
        wordOrder: ['Chủ ngữ', 'Thời gian (下午)', '去 + Nơi chốn', 'Hành động mục đích'],
        explanation:
          'Khi diễn tả "đi đâu để làm gì", tiếng Trung nối trực tiếp hai động từ mà không cần từ nối "để": 去 + địa điểm + động từ.',
        example: {
          hanzi: '下午我去学校看书。',
          pinyin: 'Xiàwǔ wǒ qù xuéxiào kànshū.',
          meaning: 'Buổi chiều tôi đến trường đọc sách.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Hỏi muốn ăn uống gì',
        lines: [
          { speaker: 'A', hanzi: '你想喝什么？', pinyin: 'Nǐ xiǎng hē shénme?', meaning: 'Bạn muốn uống gì?' },
          { speaker: 'B', hanzi: '我想喝茶。', pinyin: 'Wǒ xiǎng hē chá.', meaning: 'Tôi muốn uống trà.' },
          { speaker: 'A', hanzi: '你想吃什么？', pinyin: 'Nǐ xiǎng chī shénme?', meaning: 'Bạn muốn ăn gì?' },
          { speaker: 'B', hanzi: '我想吃米饭和中国菜。', pinyin: 'Wǒ xiǎng chī mǐfàn hé Zhōngguó cài.', meaning: 'Tôi muốn ăn cơm và món Trung Quốc.' },
        ],
      },
      {
        title: 'Tình huống 2: Kế hoạch buổi chiều',
        lines: [
          { speaker: 'A', hanzi: '下午你想去哪儿？', pinyin: 'Xiàwǔ nǐ xiǎng qù nǎr?', meaning: 'Buổi chiều bạn muốn đi đâu?' },
          { speaker: 'B', hanzi: '下午我想去商店买东西。你呢？', pinyin: 'Xiàwǔ wǒ xiǎng qù shāngdiàn mǎi dōngxi. Nǐ ne?', meaning: 'Chiều nay tôi muốn đi cửa hàng mua đồ. Còn bạn?' },
          { speaker: 'A', hanzi: '我去学校看书。', pinyin: 'Wǒ qù xuéxiào kànshū.', meaning: 'Tôi đi đến trường đọc sách.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L8-1',
        audioHanzi: '下午你想做什么？— 下午我想去学校看书。',
        audioPinyin: 'Xiàwǔ nǐ xiǎng zuò shénme? — Xiàwǔ wǒ xiǎng qù xuéxiào kànshū.',
        audioMeaning: 'Buổi chiều bạn muốn làm gì? — Buổi chiều tôi muốn đến trường đọc sách.',
        question: 'Buổi chiều người B muốn đi đâu?',
        options: ['Đi cửa hàng', 'Đến trường đọc sách', 'Về nhà nấu cơm', 'Đi bệnh viện'],
        correctIndex: 1,
        explanation: '"去学校看书" (qù xuéxiào kànshū) nghĩa là "đến trường đọc sách".',
      },
      {
        id: 'L8-2',
        audioHanzi: '你想吃米饭吗？— 不想，我想喝茶。',
        audioPinyin: 'Nǐ xiǎng chī mǐfàn ma? — Bù xiǎng, wǒ xiǎng hē chá.',
        audioMeaning: 'Bạn có muốn ăn cơm không? — Không muốn, tôi muốn uống trà.',
        question: 'Người B muốn làm gì?',
        options: ['Ăn cơm', 'Uống trà', 'Đi mua sách', 'Đi ngủ'],
        correctIndex: 1,
        explanation: 'Người B từ chối ăn cơm ("不想") và nói "我想喝茶" (Tôi muốn uống trà).',
      },
    ],
  },
  {
    lesson: 9,
    title: 'Bài 9: 这个杯子多少钱 — Cái cốc này bao nhiêu tiền',
    theme: 'Mua sắm, hỏi giá "多少钱", lượng từ "个" & đại từ "这 / 那"',
    grammar: [
      {
        title: 'Hỏi giá tiền với "多少钱" và đơn vị "块"',
        pattern: 'Chủ ngữ (Đồ vật) + 多少钱？  |  Số từ + 块 (+ 钱)',
        wordOrder: ['Đồ vật (这个杯子)', '多少 (bao nhiêu)', '钱 (tiền)'],
        explanation:
          '"多少" (duōshao) hỏi số lượng lớn hoặc giá tiền, không bắt buộc có lượng từ đi kèm. Đơn vị tiền tệ trong khẩu ngữ là "块" (kuài - tệ/đồng).',
        example: {
          hanzi: '这个杯子二十八块钱。',
          pinyin: 'Zhège bēizi èrshíbā kuài qián.',
          meaning: 'Cái cốc này 28 tệ.',
        },
      },
      {
        title: 'Đại từ chỉ thị "这 / 那" kết hợp lượng từ "个"',
        pattern: '这 / 那 + (Số từ) + 个 + Danh từ',
        wordOrder: ['这 (này) / 那 (kia)', 'Lượng từ (个)', 'Danh từ (杯子 / 人)'],
        explanation:
          'Khi dùng "这" (zhè - này) hoặc "那" (nà - kia) trực tiếp trước danh từ, cần có lượng từ ở giữa (phổ biến nhất là "个"). Lưu ý: "这个杯子" (cái cốc này), "那个杯子" (cái cốc kia).',
        example: {
          hanzi: '我想买那个小杯子。',
          pinyin: 'Wǒ xiǎng mǎi nàge xiǎo bēizi.',
          meaning: 'Tôi muốn mua cái cốc nhỏ kia.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Mua cốc ở cửa hàng',
        lines: [
          { speaker: 'A', hanzi: '你好！请问这个杯子多少钱？', pinyin: 'Nǐ hǎo! Qǐngwèn zhège bēizi duōshao qián?', meaning: 'Xin chào! Xin hỏi cái cốc này bao nhiêu tiền?' },
          { speaker: 'B', hanzi: '这个杯子二十八块钱。', pinyin: 'Zhège bēizi èrshíbā kuài qián.', meaning: 'Cái cốc này 28 tệ.' },
          { speaker: 'A', hanzi: '那个小杯子多少钱？', pinyin: 'Nàge xiǎo bēizi duōshao qián?', meaning: 'Cái cốc nhỏ kia bao nhiêu tiền?' },
          { speaker: 'B', hanzi: '那个十八块钱。', pinyin: 'Nàge shíbā kuài qián.', meaning: 'Cái kia 18 tệ.' },
        ],
      },
      {
        title: 'Tình huống 2: Chỉ vật ở gần và xa',
        lines: [
          { speaker: 'A', hanzi: '那是什么？', pinyin: 'Nà shì shénme?', meaning: 'Kia là cái gì?' },
          { speaker: 'B', hanzi: '那是一只小猫，很可爱！', pinyin: 'Nà shì yì zhī xiǎo māo, hěn kě\'ài!', meaning: 'Kia là một chú mèo con, rất đáng yêu!' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L9-1',
        audioHanzi: '这个大杯子三十块，那个小杯子十八块。我要买小的。',
        audioPinyin: 'Zhège dà bēizi sānshí kuài, nàge xiǎo bēizi shíbā kuài. Wǒ yào mǎi xiǎo de.',
        audioMeaning: 'Cái cốc to này 30 tệ, cái cốc nhỏ kia 18 tệ. Tôi muốn mua cái nhỏ.',
        question: 'Người nói sẽ trả bao nhiêu tiền cho cái cốc mình chọn?',
        options: ['18 tệ', '20 tệ', '28 tệ', '30 tệ'],
        correctIndex: 0,
        explanation: 'Người nói chọn cái cốc nhỏ ("我要买小的"), giá là "十八块" (18 tệ).',
      },
      {
        id: 'L9-2',
        audioHanzi: '请问，你们商店有杯子吗？— 有，这儿有很多杯子。',
        audioPinyin: 'Qǐngwèn, nǐmen shāngdiàn yǒu bēizi ma? — Yǒu, zhèr yǒu hěn duō bēizi.',
        audioMeaning: 'Xin hỏi, cửa hàng các bạn có cốc không? — Có, ở đây có rất nhiều cốc.',
        question: 'Người A muốn mua thứ gì?',
        options: ['Sách', 'Cốc', 'Quần áo', 'Táo'],
        correctIndex: 1,
        explanation: '"杯子" (bēizi) nghĩa là "cái cốc, cái ly".',
      },
    ],
  },
  {
    lesson: 10,
    title: 'Bài 10: 小猫在椅子下面 — Mèo con ở dưới ghế',
    theme: 'Động từ "在", hỏi vị trí "在哪儿" & phương vị từ',
    grammar: [
      {
        title: 'Câu chỉ vị trí với động từ "在"',
        pattern: 'Người / Vật + 在 + Địa điểm / Phương vị',
        wordOrder: ['Chủ ngữ (Người/Vật)', '在 (ở)', 'Vị trí (哪儿 / 这儿 / 椅子下面)'],
        explanation:
          '"在" (zài) làm động từ chính mang nghĩa "ở tại". Để hỏi vị trí dùng "在哪儿？" (zài nǎr - ở đâu?).',
        example: {
          hanzi: '小狗在哪儿？小狗在椅子下面。',
          pinyin: 'Xiǎo gǒu zài nǎr? Xiǎo gǒu zài yǐzi xiàmiàn.',
          meaning: 'Chó con ở đâu? Chó con ở dưới cái ghế.',
        },
      },
      {
        title: 'Cấu trúc Danh từ + Phương vị từ',
        pattern: 'Danh từ + 上面 / 下面 / 前面 / 后面',
        wordOrder: ['Vật mốc (椅子 / 学校)', 'Phương vị từ (上面 / 下面 / 前面 / 后面)'],
        explanation:
          'Ngược với tiếng Việt ("trên ghế", "sau trường"), tiếng Trung đặt phương vị từ SAU danh từ làm mốc: 椅子上面 (trên ghế), 学校后面 (sau trường).',
        example: {
          hanzi: '商店在学校前面，医院在学校后面。',
          pinyin: 'Shāngdiàn zài xuéxiào qiánmiàn, yīyuàn zài xuéxiào hòumiàn.',
          meaning: 'Cửa hàng ở phía trước trường học, bệnh viện ở phía sau trường học.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Tìm thú cưng trong nhà',
        lines: [
          { speaker: 'A', hanzi: '小猫在哪儿？', pinyin: 'Xiǎo māo zài nǎr?', meaning: 'Mèo con ở đâu rồi?' },
          { speaker: 'B', hanzi: '小猫在那儿，在椅子上面。', pinyin: 'Xiǎo māo zài nàr, zài yǐzi shàngmiàn.', meaning: 'Mèo con ở kia kìa, ở trên ghế.' },
          { speaker: 'A', hanzi: '小狗呢？', pinyin: 'Xiǎo gǒu ne?', meaning: 'Còn chó con?' },
          { speaker: 'B', hanzi: '小狗在椅子下面。', pinyin: 'Xiǎo gǒu zài yǐzi xiàmiàn.', meaning: 'Chó con ở bên dưới ghế.' },
        ],
      },
      {
        title: 'Tình huống 2: Hỏi vị trí cửa hàng',
        lines: [
          { speaker: 'A', hanzi: '请问，商店在哪儿？', pinyin: 'Qǐngwèn, shāngdiàn zài nǎr?', meaning: 'Xin hỏi, cửa hàng ở đâu?' },
          { speaker: 'B', hanzi: '商店在学校后面。', pinyin: 'Shāngdiàn zài xuéxiào hòumiàn.', meaning: 'Cửa hàng ở phía sau trường học.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L10-1',
        audioHanzi: '小猫在椅子上面，小狗在椅子下面。',
        audioPinyin: 'Xiǎo māo zài yǐzi shàngmiàn, xiǎo gǒu zài yǐzi xiàmiàn.',
        audioMeaning: 'Mèo con ở trên ghế, chó con ở dưới ghế.',
        question: 'Chó con đang ở đâu?',
        options: ['Bên trên ghế', 'Bên dưới ghế', 'Phía trước ghế', 'Phía sau ghế'],
        correctIndex: 1,
        explanation: '"小狗在椅子下面" nghĩa là chó con ở bên dưới ghế ("下面" = bên dưới).',
      },
      {
        id: 'L10-2',
        audioHanzi: '前面那个人是谁？— 他是我的汉语老师。',
        audioPinyin: 'Qiánmiàn nàge rén shì shéi? — Tā shì wǒ de Hànyǔ lǎoshī.',
        audioMeaning: 'Người phía trước kia là ai? — Ông ấy là giáo viên tiếng Trung của tôi.',
        question: 'Người giáo viên đang ở vị trí nào?',
        options: ['Phía sau', 'Bên trong', 'Phía trước', 'Bên dưới'],
        correctIndex: 2,
        explanation: '"前面" (qiánmiàn) nghĩa là "phía trước".',
      },
    ],
  },
  {
    lesson: 11,
    title: 'Bài 11: 桌子上面有什么 — Trên bàn có gì',
    theme: 'Câu tồn tại "Địa điểm + 有", liên từ "和", "能" & nơi làm việc',
    grammar: [
      {
        title: 'Câu tồn tại với "有" và liên từ "和"',
        pattern: 'Địa điểm / Phương vị + 有 + A + 和 + B',
        wordOrder: ['Vị trí (桌子上面)', '有 (có)', 'Danh từ A', '和 (và)', 'Danh từ B'],
        explanation:
          'Dùng "Địa điểm + 有 + Vật" để nói ở đâu có cái gì. "和" (hé - và) chỉ dùng để nối hai danh từ hoặc cụm danh từ, KHÔNG dùng để nối hai mệnh đề.',
        example: {
          hanzi: '桌子上面有一台电脑和三本书。',
          pinyin: 'Zhuōzi shàngmiàn yǒu yì tái diànnǎo hé sān běn shū.',
          meaning: 'Trên bàn có một chiếc máy tính và ba quyển sách.',
        },
      },
      {
        title: 'Động từ năng nguyện "能" (có thể / được phép) & "在 + Địa điểm + 工作"',
        pattern: 'Chủ ngữ + 能 + Động từ + 吗？  |  Chủ ngữ + 在 + Địa điểm + Động từ',
        wordOrder: ['Chủ ngữ', '在 + Nơi chốn (在医院)', 'Động từ (工作)'],
        explanation:
          '"能" (néng) hỏi sự cho phép hoặc khả năng thực hiện. Khi nói "làm gì ở đâu", cụm "在 + địa điểm" PHẢI đứng TRƯỚC động từ (khác tiếng Việt: "làm việc ở bệnh viện" → "在医院工作").',
        example: {
          hanzi: '我能坐这儿吗？我爸爸在医院工作。',
          pinyin: 'Wǒ néng zuò zhèr ma? Wǒ bàba zài yīyuàn gōngzuò.',
          meaning: 'Tôi có thể ngồi đây không? Bố tôi làm việc ở bệnh viện.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Hỏi đồ vật trên bàn & xin phép ngồi',
        lines: [
          { speaker: 'A', hanzi: '请问，我能坐这儿吗？', pinyin: 'Qǐngwèn, wǒ néng zuò zhèr ma?', meaning: 'Xin hỏi, tôi có thể ngồi đây không?' },
          { speaker: 'B', hanzi: '请坐！', pinyin: 'Qǐng zuò!', meaning: 'Mời ngồi!' },
          { speaker: 'A', hanzi: '桌子上面有什么？', pinyin: 'Zhuōzi shàngmiàn yǒu shénme?', meaning: 'Trên bàn có gì vậy?' },
          { speaker: 'B', hanzi: '有一个电脑和两本汉语书。', pinyin: 'Yǒu yí gè diànnǎo hé liǎng běn Hànyǔ shū.', meaning: 'Có một cái máy tính và hai quyển sách tiếng Trung.' },
        ],
      },
      {
        title: 'Tình huống 2: Hỏi nơi làm việc',
        lines: [
          { speaker: 'A', hanzi: '你儿子在哪儿工作？', pinyin: 'Nǐ érzi zài nǎr gōngzuò?', meaning: 'Con trai bạn làm việc ở đâu?' },
          { speaker: 'B', hanzi: '他在医院工作，他是医生。', pinyin: 'Tā zài yīyuàn gōngzuò, tā shì yīshēng.', meaning: 'Nó làm việc ở bệnh viện, nó là bác sĩ.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L11-1',
        audioHanzi: '你在哪儿工作？— 我在医院工作，我是医生。',
        audioPinyin: 'Nǐ zài nǎr gōngzuò? — Wǒ zài yīyuàn gōngzuò, wǒ shì yīshēng.',
        audioMeaning: 'Bạn làm việc ở đâu? — Tôi làm việc ở bệnh viện, tôi là bác sĩ.',
        question: 'Người B làm việc ở đâu?',
        options: ['Ở trường học', 'Ở cửa hàng', 'Ở bệnh viện', 'Ở nhà'],
        correctIndex: 2,
        explanation: '"在医院工作" (zài yīyuàn gōngzuò) nghĩa là "làm việc ở bệnh viện".',
      },
      {
        id: 'L11-2',
        audioHanzi: '桌子上面有电脑和书，椅子上面有一只小猫。',
        audioPinyin: 'Zhuōzi shàngmiàn yǒu diànnǎo hé shū, yǐzi shàngmiàn yǒu yì zhī xiǎo māo.',
        audioMeaning: 'Trên bàn có máy tính và sách, trên ghế có một con mèo nhỏ.',
        question: 'Trên bàn có những thứ gì?',
        options: ['Cốc và trà', 'Máy tính và sách', 'Mèo con và chó con', 'Hoa quả và nước'],
        correctIndex: 1,
        explanation: '"桌子上面有电脑和书" nghĩa là trên bàn có máy tính ("电脑") và sách ("书").',
      },
    ],
  },
  {
    lesson: 12,
    title: 'Bài 12: 现在几点 — Bây giờ là mấy giờ',
    theme: 'Cách nói giờ phút, "什么时候" & thời gian làm trạng ngữ',
    grammar: [
      {
        title: 'Cách hỏi và nói giờ phút với "点" và "分"',
        pattern: '现在 + 几点 (几分)？  |  X点 (Y分)',
        wordOrder: ['Buổi (上午/中午/下午)', 'Giờ (八点)', 'Phút (二十分)'],
        explanation:
          '"点" (diǎn) là giờ, "分" (fēn) là phút. Khi số phút nhỏ hơn 10 thường thêm "零" (líng), ví dụ 8:05 là 八点零五分. Buổi trong ngày đặt trước giờ.',
        example: {
          hanzi: '现在上午十点十分。',
          pinyin: 'Xiànzài shàngwǔ shí diǎn shí fēn.',
          meaning: 'Bây giờ là 10 giờ 10 phút sáng.',
        },
      },
      {
        title: 'Từ chỉ thời gian làm trạng ngữ & câu hỏi "什么时候"',
        pattern: 'Chủ ngữ + Thời gian (hoặc 什么时候) + Động từ + Tân ngữ',
        wordOrder: ['Chủ ngữ (我们)', 'Thời gian (中午十二点)', 'Động từ (吃饭 / 回家)'],
        explanation:
          'Từ chỉ thời gian (như 现在, 中午, 五点) hoặc từ hỏi "什么时候" (khi nào) luôn đặt TRƯỚC động từ (có thể đứng trước hoặc sau chủ ngữ).',
        example: {
          hanzi: '你什么时候回家？我下午五点回家。',
          pinyin: 'Nǐ shénme shíhou huí jiā? Wǒ xiàwǔ wǔ diǎn huí jiā.',
          meaning: 'Khi nào bạn về nhà? Tôi về nhà lúc 5 giờ chiều.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Hỏi giờ ăn cơm',
        lines: [
          { speaker: 'A', hanzi: '现在几点？', pinyin: 'Xiànzài jǐ diǎn?', meaning: 'Bây giờ mấy giờ rồi?' },
          { speaker: 'B', hanzi: '现在十一点半。', pinyin: 'Xiànzài shíyī diǎn bàn.', meaning: 'Bây giờ là 11 giờ rưỡi.' },
          { speaker: 'A', hanzi: '我们几点吃饭？', pinyin: 'Wǒmen jǐ diǎn chīfàn?', meaning: 'Mấy giờ chúng ta ăn cơm?' },
          { speaker: 'B', hanzi: '中午十二点吃饭。', pinyin: 'Zhōngwǔ shí\'èr diǎn chīfàn.', meaning: '12 giờ trưa ăn cơm.' },
        ],
      },
      {
        title: 'Tình huống 2: Hẹn đi xem phim',
        lines: [
          { speaker: 'A', hanzi: '你什么时候去看电影？', pinyin: 'Nǐ shénme shíhou qù kàn diànyǐng?', meaning: 'Khi nào bạn đi xem phim?' },
          { speaker: 'B', hanzi: '下午四点十分。', pinyin: 'Xiàwǔ sì diǎn shí fēn.', meaning: '4 giờ 10 phút chiều.' },
          { speaker: 'A', hanzi: '你住在北京吗？', pinyin: 'Nǐ zhù zài Běijīng ma?', meaning: 'Bạn sống ở Bắc Kinh à?' },
          { speaker: 'B', hanzi: '对，我住在这儿三天。', pinyin: 'Duì, wǒ zhù zài zhèr sān tiān.', meaning: 'Đúng, tôi ở đây ba ngày.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L12-1',
        audioHanzi: '现在上午九点二十分，我们中午十二点吃饭。',
        audioPinyin: 'Xiànzài shàngwǔ jiǔ diǎn èrshí fēn, wǒmen zhōngwǔ shí\'èr diǎn chīfàn.',
        audioMeaning: 'Bây giờ là 9 giờ 20 phút sáng, chúng tôi ăn cơm lúc 12 giờ trưa.',
        question: 'Bây giờ là mấy giờ?',
        options: ['9 giờ 20 phút', '9 giờ 12 phút', '12 giờ đúng', '10 giờ 20 phút'],
        correctIndex: 0,
        explanation: '"九点二十分" (jiǔ diǎn èrshí fēn) là 9 giờ 20 phút.',
      },
      {
        id: 'L12-2',
        audioHanzi: '爸爸什么时候回家？— 下午五点回家。',
        audioPinyin: 'Bàba shénme shíhou huí jiā? — Xiàwǔ wǔ diǎn huí jiā.',
        audioMeaning: 'Khi nào bố về nhà? — 5 giờ chiều về nhà.',
        question: 'Bố về nhà lúc mấy giờ?',
        options: ['5 giờ sáng', '12 giờ trưa', '4 giờ chiều', '5 giờ chiều'],
        correctIndex: 3,
        explanation: '"下午五点回家" nghĩa là về nhà lúc 5 giờ chiều.',
      },
    ],
  },
  {
    lesson: 13,
    title: 'Bài 13: 明天天气怎么样 — Thời tiết ngày mai thế nào',
    theme: 'Hỏi tình trạng "怎么样", cảm thán "太…了" & xưng hô lịch sự',
    grammar: [
      {
        title: 'Hỏi tình trạng, nhận xét với "怎么样"',
        pattern: 'Chủ ngữ (Thời tiết / Vật / Việc) + 怎么样？',
        wordOrder: ['Chủ ngữ (明天天气)', '怎么样 (thế nào / ra sao)'],
        explanation:
          '"怎么样" (zěnmeyàng) đặt cuối câu để hỏi tình trạng, chất lượng hoặc ý kiến về một sự việc, thời tiết, sức khỏe.',
        example: {
          hanzi: '明天天气怎么样？明天不冷也不热。',
          pinyin: 'Míngtiān tiānqì zěnmeyàng? Míngtiān bù lěng yě bú rè.',
          meaning: 'Thời tiết ngày mai thế nào? Ngày mai không lạnh cũng không nóng.',
        },
      },
      {
        title: 'Cấu trúc cảm thán "太 + Tính từ + 了"',
        pattern: 'Chủ ngữ + 太 + Tính từ + 了！',
        wordOrder: ['Chủ ngữ (今天)', '太 (quá)', 'Tính từ (热 / 冷 / 好)', '了'],
        explanation:
          '"太…了" (tài... le) biểu thị mức độ rất cao hoặc vượt mức mong đợi (nóng quá, lạnh quá, tốt quá). Dạng phủ định "不太 + Tính từ" không dùng "了".',
        example: {
          hanzi: '今天太热了！多吃水果吧。',
          pinyin: 'Jīntiān tài rè le! Duō chī shuǐguǒ ba.',
          meaning: 'Hôm nay nóng quá! Ăn nhiều hoa quả nhé.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Hỏi thời tiết hôm nay & ngày mai',
        lines: [
          { speaker: 'A', hanzi: '今天天气怎么样？', pinyin: 'Jīntiān tiānqì zěnmeyàng?', meaning: 'Thời tiết hôm nay thế nào?' },
          { speaker: 'B', hanzi: '今天太冷了，而且下雨了。', pinyin: 'Jīntiān tài lěng le, érqiě xiàyǔ le.', meaning: 'Hôm nay lạnh quá, hơn nữa trời mưa rồi.' },
          { speaker: 'A', hanzi: '明天会下雨吗？', pinyin: 'Míngtiān huì xiàyǔ ma?', meaning: 'Ngày mai trời có mưa không?' },
          { speaker: 'B', hanzi: '明天不会下雨，天气很好。', pinyin: 'Míngtiān bú huì xiàyǔ, tiānqì hěn hǎo.', meaning: 'Ngày mai không mưa đâu, thời tiết rất đẹp.' },
        ],
      },
      {
        title: 'Tình huống 2: Tiếp đón khách lịch sự',
        lines: [
          { speaker: 'A', hanzi: '王先生，李小姐今天会来吗？', pinyin: 'Wáng xiānsheng, Lǐ xiǎojiě jīntiān huì lái ma?', meaning: 'Ông Vương, hôm nay cô Lý có đến không?' },
          { speaker: 'B', hanzi: '她下午来。请吃一点儿水果！', pinyin: 'Tā xiàwǔ lái. Qǐng chī yìdiǎnr shuǐguǒ!', meaning: 'Chiều nay cô ấy đến. Mời ăn một chút hoa quả!' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L13-1',
        audioHanzi: '昨天天气太热了，今天下雨了，很冷。',
        audioPinyin: 'Zuótiān tiānqì tài rè le, jīntiān xiàyǔ le, hěn lěng.',
        audioMeaning: 'Thời tiết hôm qua nóng quá, hôm nay trời mưa rồi, rất lạnh.',
        question: 'Thời tiết hôm nay thế nào?',
        options: ['Rất nóng', 'Trời mưa và lạnh', 'Không nóng không lạnh', 'Rất đẹp'],
        correctIndex: 1,
        explanation: '"今天下雨了，很冷" nghĩa là hôm nay trời mưa và rất lạnh.',
      },
      {
        id: 'L13-2',
        audioHanzi: '李小姐，请来吃一点儿水果。— 谢谢王先生！',
        audioPinyin: 'Lǐ xiǎojiě, qǐng lái chī yìdiǎnr shuǐguǒ. — Xièxie Wáng xiānsheng!',
        audioMeaning: 'Cô Lý, mời đến ăn một chút hoa quả. — Cảm ơn ông Vương!',
        question: 'Ông Vương mời cô Lý ăn gì?',
        options: ['Cơm', 'Món Trung Quốc', 'Hoa quả', 'Bánh'],
        correctIndex: 2,
        explanation: '"水果" (shuǐguǒ) nghĩa là "hoa quả, trái cây".',
      },
    ],
  },
  {
    lesson: 14,
    title: 'Bài 14: 他在睡觉呢 — Anh ấy đang ngủ đấy',
    theme: 'Thì tiếp diễn "在…呢", gọi điện thoại "喂" & sở thích "喜欢 / 爱"',
    grammar: [
      {
        title: 'Thì hiện tại tiếp diễn với "在 + Động từ + 呢"',
        pattern: 'Chủ ngữ + (正)在 + Động từ + Tân ngữ + (呢)',
        wordOrder: ['Chủ ngữ', '在 (đang)', 'Động từ (看电视 / 睡觉 / 打电话)', '呢'],
        explanation:
          'Đặt "在" (zài) trước động từ và/hoặc "呢" (ne) cuối câu để diễn tả hành động đang diễn ra ngay lúc nói. Phủ định dùng "没在 + Động từ".',
        example: {
          hanzi: '喂，你在做什么呢？我在看电视呢。',
          pinyin: 'Wèi, nǐ zài zuò shénme ne? Wǒ zài kàn diànshì ne.',
          meaning: 'Alo, bạn đang làm gì thế? Tôi đang xem TV đấy.',
        },
      },
      {
        title: 'Diễn tả sở thích với "喜欢" và "爱"',
        pattern: 'Chủ ngữ + 喜欢 / 爱 + Danh từ / Động từ',
        wordOrder: ['Chủ ngữ', '很 / 非常 (tùy chọn)', '喜欢 / 爱', 'Đối tượng / Hành động'],
        explanation:
          '"喜欢" (xǐhuan - thích) và "爱" (ài - yêu/rất thích) có thể kết hợp với cả danh từ (喜欢苹果) lẫn cụm động từ (喜欢看书, 爱喝水).',
        example: {
          hanzi: '她很喜欢买漂亮的衣服。',
          pinyin: 'Tā hěn xǐhuan mǎi piàoliang de yīfu.',
          meaning: 'Cô ấy rất thích mua quần áo đẹp.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Gọi điện thoại hỏi thăm',
        lines: [
          { speaker: 'A', hanzi: '喂，你在做什么呢？', pinyin: 'Wèi, nǐ zài zuò shénme ne?', meaning: 'Alo, bạn đang làm gì thế?' },
          { speaker: 'B', hanzi: '我在看电视呢。你呢？', pinyin: 'Wǒ zài kàn diànshì ne. Nǐ ne?', meaning: 'Tôi đang xem TV. Còn bạn?' },
          { speaker: 'A', hanzi: '我在给妈妈打电话。', pinyin: 'Wǒ zài gěi māma dǎ diànhuà.', meaning: 'Tôi đang gọi điện cho mẹ.' },
          { speaker: 'B', hanzi: '他呢？他在睡觉呢。', pinyin: 'Tā ne? Tā zài shuìjiào ne.', meaning: 'Còn anh ấy? Anh ấy đang ngủ đấy.' },
        ],
      },
      {
        title: 'Tình huống 2: Mua quần áo & trái cây yêu thích',
        lines: [
          { speaker: 'A', hanzi: '你喜欢吃苹果吗？', pinyin: 'Nǐ xǐhuan chī píngguǒ ma?', meaning: 'Bạn có thích ăn táo không?' },
          { speaker: 'B', hanzi: '我很爱吃苹果，也喜欢喝水。', pinyin: 'Wǒ hěn ài chī píngguǒ, yě xǐhuan hē shuǐ.', meaning: 'Tôi rất thích ăn táo, cũng thích uống nước.' },
          { speaker: 'A', hanzi: '你今天买的衣服很漂亮！', pinyin: 'Nǐ jīntiān mǎi de yīfu hěn piàoliang!', meaning: 'Bộ quần áo bạn mua hôm nay rất đẹp!' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L14-1',
        audioHanzi: '喂，请问王明在吗？— 他在睡觉呢，请下午再打电话吧。',
        audioPinyin: 'Wèi, qǐngwèn Wáng Míng zài ma? — Tā zài shuìjiào ne, qǐng xiàwǔ zài dǎ diànhuà ba.',
        audioMeaning: 'Alo, xin hỏi Vương Minh có ở đó không? — Anh ấy đang ngủ, xin hãy gọi lại vào buổi chiều nhé.',
        question: 'Vương Minh hiện tại đang làm gì?',
        options: ['Đang xem TV', 'Đang đi mua quần áo', 'Đang ngủ', 'Đang ăn táo'],
        correctIndex: 2,
        explanation: '"他在睡觉呢" (tā zài shuìjiào ne) nghĩa là "Anh ấy đang ngủ đấy".',
      },
      {
        id: 'L14-2',
        audioHanzi: '我买了一件新衣服，很漂亮，我非常喜欢。',
        audioPinyin: 'Wǒ mǎi le yí jiàn xīn yīfu, hěn piàoliang, wǒ fēicháng xǐhuan.',
        audioMeaning: 'Tôi đã mua một chiếc áo mới, rất đẹp, tôi vô cùng thích.',
        question: 'Người nói cảm thấy thế nào về chiếc áo mới?',
        options: ['Rất đắt', 'Rất to', 'Rất đẹp và rất thích', 'Không thích lắm'],
        correctIndex: 2,
        explanation: '"很漂亮，我非常喜欢" nghĩa là rất đẹp và vô cùng thích.',
      },
    ],
  },
  {
    lesson: 15,
    title: 'Bài 15: 我是坐飞机来的 — Tôi đi máy bay đến',
    theme: 'Cấu trúc nhấn mạnh "是…的", phó từ "都" & phương tiện di chuyển',
    grammar: [
      {
        title: 'Cấu trúc nhấn mạnh "是…的" (thời gian, phương thức, địa điểm)',
        pattern: 'Chủ ngữ + 是 + Phương thức / Thời gian / Địa điểm + Động từ + 的',
        wordOrder: ['Chủ ngữ', '是', 'Phương tiện (坐飞机 / 坐出租车)', 'Động từ (来)', '的'],
        explanation:
          'Cấu trúc "是…的" (shì... de) dùng cho sự việc ĐÃ xảy ra, nhấn mạnh cách thức, thời gian hoặc địa điểm thực hiện hành động (đi bằng máy bay, đi taxi, đến khi nào...).',
        example: {
          hanzi: '我是坐飞机来中国的。',
          pinyin: 'Wǒ shì zuò fēijī lái Zhōngguó de.',
          meaning: 'Tôi đi máy bay đến Trung Quốc.',
        },
      },
      {
        title: 'Phó từ "都" (đều) và lượng ít "一点儿"',
        pattern: 'Chủ ngữ số nhiều + 都 + Động từ / Tính từ  |  Động từ + 一点儿 + Danh từ',
        wordOrder: ['Chủ ngữ số nhiều (我们)', '都 (đều)', 'Vị ngữ (很高兴 / 认识他)'],
        explanation:
          '"都" (dōu) luôn đứng TRƯỚC động từ/tính từ và bao quát toàn bộ chủ ngữ đứng trước nó. "一点儿" (yìdiǎnr - một chút) đặt trước danh từ để chỉ số lượng ít.',
        example: {
          hanzi: '我们都很高兴认识你！我会说一点儿汉语。',
          pinyin: 'Wǒmen dōu hěn gāoxìng rènshi nǐ! Wǒ huì shuō yìdiǎnr Hànyǔ.',
          meaning: 'Chúng tôi đều rất vui được quen bạn! Tôi biết nói một chút tiếng Trung.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Tình huống 1: Hỏi cách di chuyển đến Bắc Kinh',
        lines: [
          { speaker: 'A', hanzi: '很高兴认识你！你是怎么来北京的？', pinyin: 'Hěn gāoxìng rènshi nǐ! Nǐ shì zěnme lái Běijīng de?', meaning: 'Rất vui được quen bạn! Bạn đến Bắc Kinh bằng cách nào?' },
          { speaker: 'B', hanzi: '我是坐飞机来的。你呢？', pinyin: 'Wǒ shì zuò fēijī lái de. Nǐ ne?', meaning: 'Tôi đi máy bay đến. Còn bạn?' },
          { speaker: 'A', hanzi: '我是坐出租车去火车站的。', pinyin: 'Wǒ shì zuò chūzūchē qù huǒchēzhàn de.', meaning: 'Tôi đi taxi ra ga tàu hỏa.' },
        ],
      },
      {
        title: 'Tình huống 2: Mua đồ & nghe nhạc cùng bạn',
        lines: [
          { speaker: 'A', hanzi: '你在商店买东西了吗？', pinyin: 'Nǐ zài shāngdiàn mǎi dōngxi le ma?', meaning: 'Bạn đã mua đồ ở cửa hàng chưa?' },
          { speaker: 'B', hanzi: '买了一点儿水果，人很少。', pinyin: 'Mǎi le yìdiǎnr shuǐguǒ, rén hěn shǎo.', meaning: 'Mua một ít hoa quả thôi, người rất ít.' },
          { speaker: 'A', hanzi: '我们都喜欢听汉语歌。', pinyin: 'Wǒmen dōu xǐhuan tīng Hànyǔ gē.', meaning: 'Chúng tôi đều thích nghe nhạc tiếng Trung.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L15-1',
        audioHanzi: '你是怎么来北京的？— 我是坐飞机来的，然后坐出租车去酒店。',
        audioPinyin: 'Nǐ shì zěnme lái Běijīng de? — Wǒ shì zuò fēijī lái de, ránhòu zuò chūzūchē qù jiǔdiàn.',
        audioMeaning: 'Bạn đến Bắc Kinh bằng gì? — Tôi đi máy bay đến, sau đó đi taxi đến khách sạn.',
        question: 'Người B đến Bắc Kinh bằng phương tiện gì?',
        options: ['Tàu hỏa', 'Máy bay', 'Xe đạp', 'Đi bộ'],
        correctIndex: 1,
        explanation: '"我是坐飞机来的" (wǒ shì zuò fēijī lái de) nghĩa là "Tôi đi máy bay đến".',
      },
      {
        id: 'L15-2',
        audioHanzi: '我们都认识张老师，大家都很高兴听他的课。',
        audioPinyin: 'Wǒmen dōu rènshi Zhāng lǎoshī, dàjiā dōu hěn gāoxìng tīng tā de kè.',
        audioMeaning: 'Chúng tôi đều quen thầy Trương, mọi người đều rất vui khi nghe thầy giảng bài.',
        question: 'Mọi người cảm thấy thế nào khi nghe tiết học của thầy Trương?',
        options: ['Rất buồn ngủ', 'Rất lạnh', 'Rất vui vẻ', 'Rất ít người'],
        correctIndex: 2,
        explanation: '"都很高兴" (dōu hěn gāoxìng) nghĩa là "đều rất vui vẻ".',
      },
    ],
  },
];

export function getLocalizedLessons(lang = 'vi') {
  const base = lang === 'en' ? HSK1_LESSONS_EN : HSK1_LESSONS;
  return [...base, ...getExtraLessons(lang)];
}

export function getLessonGuide(lessonNumber, lang = 'vi') {
  const num = Number(lessonNumber);
  const list = getLocalizedLessons(lang);
  return list.find((item) => item.lesson === num) || null;
}

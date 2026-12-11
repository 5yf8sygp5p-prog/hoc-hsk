export const HSK1_LESSONS_EN = [
  {
    lesson: 1,
    title: 'Lesson 1: 你好 — Hello',
    theme: 'Basic greetings, apologies, thanks & polite expressions',
    grammar: [
      {
        title: 'Greetings & Polite Expressions',
        pattern: 'Person + 你好 / 谢谢 / 对不起 / 再见',
        wordOrder: ['Person (optional)', 'Greeting / Thanks / Apology'],
        explanation:
          'Place a name, title, or pronoun before or after polite expressions. Reply to "谢谢" (Thank you) with "不客气" (You’re welcome), and reply to "对不起" (Sorry) with "没关系" (It’s okay).',
        example: {
          hanzi: '你好！谢谢你。',
          pinyin: 'Nǐ hǎo! Xièxie nǐ.',
          meaning: 'Hello! Thank you.',
        },
      },
      {
        title: 'Polite Requests with "请" & Negation with "不"',
        pattern: '请 + Verb  |  Subject + 不 + Verb / Adjective',
        wordOrder: ['请 (Please)', 'Verb', 'Object'],
        explanation:
          '"请" (qǐng) starts a sentence to make a polite request ("please"). "不" (bù) negates verbs or adjectives; before a 4th-tone syllable (like 是, 客), "不" shifts to 2nd tone (bú).',
        example: {
          hanzi: '请坐，不客气。',
          pinyin: 'Qǐng zuò, bú kèqi.',
          meaning: 'Please have a seat; you’re welcome.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Greeting & Saying Thanks',
        lines: [
          { speaker: 'A', hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Hello!' },
          { speaker: 'B', hanzi: '你好！请坐。', pinyin: 'Nǐ hǎo! Qǐng zuò.', meaning: 'Hello! Please sit down.' },
          { speaker: 'A', hanzi: '谢谢你！', pinyin: 'Xièxie nǐ!', meaning: 'Thank you!' },
          { speaker: 'B', hanzi: '不客气！', pinyin: 'Bú kèqi!', meaning: 'You’re welcome!' },
        ],
      },
      {
        title: 'Scenario 2: Apologizing & Saying Goodbye',
        lines: [
          { speaker: 'A', hanzi: '对不起！', pinyin: 'Duìbuqǐ!', meaning: 'I’m sorry!' },
          { speaker: 'B', hanzi: '没关系。', pinyin: 'Méi guānxi.', meaning: 'It’s okay / Never mind.' },
          { speaker: 'A', hanzi: '再见！', pinyin: 'Zàijiàn!', meaning: 'Goodbye!' },
          { speaker: 'B', hanzi: '再见！', pinyin: 'Zàijiàn!', meaning: 'Goodbye!' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L1-1',
        audioHanzi: '对不起！— 没关系。',
        audioPinyin: 'Duìbuqǐ! — Méi guānxi.',
        audioMeaning: 'Sorry! — It’s okay.',
        question: 'How did Speaker B respond?',
        options: ['It’s okay', 'You’re welcome', 'Goodbye', 'Please sit down'],
        correctIndex: 0,
        explanation:
          '"没关系" (méi guānxi) is the standard reply to "对不起" (duìbuqǐ), meaning "It’s okay / Never mind."',
      },
      {
        id: 'L1-2',
        audioHanzi: '谢谢你！— 不客气，再见！',
        audioPinyin: 'Xièxie nǐ! — Bú kèqi, zàijiàn!',
        audioMeaning: 'Thank you! — You’re welcome, goodbye!',
        question: 'What did Speaker A just say to Speaker B?',
        options: ['Apologized', 'Offered tea', 'Thanked them', 'Asked about health'],
        correctIndex: 2,
        explanation:
          '"谢谢你" (xièxie nǐ) means "Thank you," and Speaker B replied "不客气" (You’re welcome) before saying goodbye.',
      },
    ],
  },
  {
    lesson: 2,
    title: 'Lesson 2: 你叫什么名字 — What Is Your Name?',
    theme: 'Asking names, introducing occupations & yes/no questions with "吗"',
    grammar: [
      {
        title: 'Questions with "什么" (What)',
        pattern: 'Subject + 叫 + 什么 (+ 名字)？',
        wordOrder: ['Subject', 'Verb (叫 / 是)', '什么 + Noun'],
        explanation:
          'In Chinese, question words like "什么" (shénme — what) stay in the exact position of the answer rather than moving to the front of the sentence.',
        example: {
          hanzi: '你叫什么名字？我叫大卫。',
          pinyin: 'Nǐ jiào shénme míngzi? Wǒ jiào Dàwèi.',
          meaning: 'What is your name? My name is David.',
        },
      },
      {
        title: 'Statements with "是" & Yes/No Questions with "吗"',
        pattern: 'Subject + 是 / 不是 + Noun (+ 吗)？',
        wordOrder: ['Subject', '是 / 不是', 'Noun', '吗 (for question)'],
        explanation:
          '"是" (shì — am/is/are) links a subject to a noun (occupation, nationality). Add "吗" (ma) to the end of any statement to turn it into a Yes/No question.',
        example: {
          hanzi: '你是老师吗？我不是老师，我是学生。',
          pinyin: 'Nǐ shì lǎoshī ma? Wǒ bú shì lǎoshī, wǒ shì xuésheng.',
          meaning: 'Are you a teacher? I am not a teacher, I am a student.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Meeting & Asking Names',
        lines: [
          { speaker: 'A', hanzi: '你好！你叫什么名字？', pinyin: 'Nǐ hǎo! Nǐ jiào shénme míngzi?', meaning: 'Hello! What is your name?' },
          { speaker: 'B', hanzi: '你好！我叫李明。你呢？', pinyin: 'Nǐ hǎo! Wǒ jiào Lǐ Míng. Nǐ ne?', meaning: 'Hello! My name is Li Ming. And you?' },
          { speaker: 'A', hanzi: '我叫小明。', pinyin: 'Wǒ jiào Xiǎomíng.', meaning: 'My name is Xiaoming.' },
        ],
      },
      {
        title: 'Scenario 2: Occupation & Nationality',
        lines: [
          { speaker: 'A', hanzi: '你是老师吗？', pinyin: 'Nǐ shì lǎoshī ma?', meaning: 'Are you a teacher?' },
          { speaker: 'B', hanzi: '我不是老师，我是学生。', pinyin: 'Wǒ bú shì lǎoshī, wǒ shì xuésheng.', meaning: 'I am not a teacher; I am a student.' },
          { speaker: 'A', hanzi: '你是中国人吗？', pinyin: 'Nǐ shì Zhōngguó rén ma?', meaning: 'Are you Chinese?' },
          { speaker: 'B', hanzi: '是，我是中国人。', pinyin: 'Shì, wǒ shì Zhōngguó rén.', meaning: 'Yes, I am Chinese.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L2-1',
        audioHanzi: '你叫什么名字？— 我叫王小明，我是学生。',
        audioPinyin: 'Nǐ jiào shénme míngzi? — Wǒ jiào Wáng Xiǎomíng, wǒ shì xuésheng.',
        audioMeaning: 'What is your name? — My name is Wang Xiaoming; I am a student.',
        question: 'What is Speaker B’s occupation?',
        options: ['Teacher', 'Student', 'Doctor', 'Shop clerk'],
        correctIndex: 1,
        explanation: '"我是学生" (wǒ shì xuésheng) means "I am a student."',
      },
      {
        id: 'L2-2',
        audioHanzi: '你是老师吗？— 不是，我是中国人，不是老师。',
        audioPinyin: 'Nǐ shì lǎoshī ma? — Bú shì, wǒ shì Zhōngguó rén, bú shì lǎoshī.',
        audioMeaning: 'Are you a teacher? — No, I am Chinese, not a teacher.',
        question: 'Which statement is true about Speaker B?',
        options: [
          'Speaker B is a Chinese teacher',
          'Speaker B is not Chinese',
          'Speaker B is not a teacher',
          'Speaker B’s surname is Wang',
        ],
        correctIndex: 2,
        explanation: 'Speaker B clearly states "不是，我是中国人，不是老师" (not a teacher).',
      },
    ],
  },
  {
    lesson: 3,
    title: 'Lesson 3: 她是我的汉语老师 — She Is My Chinese Teacher',
    theme: 'Introducing others, possession with "的" & questions with "谁 / 哪 / 呢"',
    grammar: [
      {
        title: 'Possessive Particle "的"',
        pattern: 'Owner / Modifier + 的 + Noun',
        wordOrder: ['Owner (我)', '的 (’s / of)', 'Main Noun (老师)'],
        explanation:
          '"的" (de) connects a possessor or modifier to the main noun (like "’s" in English: 我的朋友 = my friend). For close family or school relationships, "的" can often be omitted.',
        example: {
          hanzi: '她是我的汉语老师。',
          pinyin: 'Tā shì wǒ de Hànyǔ lǎoshī.',
          meaning: 'She is my Chinese teacher.',
        },
      },
      {
        title: 'Questions with "谁", "哪" & Follow-up Particle "呢"',
        pattern: 'Subject + 是 + 谁 / 哪国人？  |  Noun / Pronoun + 呢？',
        wordOrder: ['Subject', '是', '谁 (who) / 哪国人 (which nationality)'],
        explanation:
          '"谁" (shéi) asks "who" and "哪" (nǎ) asks "which" (哪国人 = which country’s person). "呢" (ne) at the end of a phrase asks "And how about...?"',
        example: {
          hanzi: '我是学生，你呢？他是谁？',
          pinyin: 'Wǒ shì xuésheng, nǐ ne? Tā shì shéi?',
          meaning: 'I am a student, and you? Who is he?',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Asking About Teachers & Classmates',
        lines: [
          { speaker: 'A', hanzi: '她是谁？', pinyin: 'Tā shì shéi?', meaning: 'Who is she?' },
          { speaker: 'B', hanzi: '她是我的汉语老师。', pinyin: 'Tā shì wǒ de Hànyǔ lǎoshī.', meaning: 'She is my Chinese teacher.' },
          { speaker: 'A', hanzi: '他呢？他也是老师吗？', pinyin: 'Tā ne? Tā yě shì lǎoshī ma?', meaning: 'What about him? Is he also a teacher?' },
          { speaker: 'B', hanzi: '不是，他是我的同学。', pinyin: 'Bú shì, tā shì wǒ de tóngxué.', meaning: 'No, he is my classmate.' },
        ],
      },
      {
        title: 'Scenario 2: Asking Nationality & Friends',
        lines: [
          { speaker: 'A', hanzi: '你是哪国人？', pinyin: 'Nǐ shì nǎ guó rén?', meaning: 'Which country are you from?' },
          { speaker: 'B', hanzi: '我是中国人。我们是好朋友。', pinyin: 'Wǒ shì Zhōngguó rén. Wǒmen shì hǎo péngyou.', meaning: 'I am Chinese. We are good friends.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L3-1',
        audioHanzi: '他是谁？— 他不是我的老师，他是我的同学。',
        audioPinyin: 'Tā shì shéi? — Tā bú shì wǒ de lǎoshī, tā shì wǒ de tóngxué.',
        audioMeaning: 'Who is he? — He is not my teacher; he is my classmate.',
        question: 'What is Speaker B’s relationship with him?',
        options: ['Teacher', 'Classmate', 'Father & son', 'Doctor'],
        correctIndex: 1,
        explanation: '"同学" (tóngxué) means "classmate."',
      },
      {
        id: 'L3-2',
        audioHanzi: '她是我的汉语老师，她是中国人。',
        audioPinyin: 'Tā shì wǒ de Hànyǔ lǎoshī, tā shì Zhōngguó rén.',
        audioMeaning: 'She is my Chinese teacher; she is Chinese.',
        question: 'What subject does she teach?',
        options: ['Chinese language', 'English', 'Cooking', 'Music'],
        correctIndex: 0,
        explanation: '"汉语老师" (Hànyǔ lǎoshī) means "Chinese language teacher."',
      },
    ],
  },
  {
    lesson: 4,
    title: 'Lesson 4: 你家有几口人 — How Many People Are in Your Family?',
    theme: 'Family members, "有" (to have), asking numbers with "几" & particle "了"',
    grammar: [
      {
        title: 'Possession with "有" & Asking Small Numbers with "几"',
        pattern: 'Place / Person + 有 + Number + Measure Word + Noun',
        wordOrder: ['Subject (我家)', '有 (have)', 'Number / 几', 'Measure Word (口)', 'Noun (人)'],
        explanation:
          '"有" (yǒu) means "to have." "几" (jǐ) asks "how many" (usually for numbers under 10) and requires a measure word. "口" (kǒu) is the measure word for family members.',
        example: {
          hanzi: '你家有几口人？我家有四口人。',
          pinyin: 'Nǐ jiā yǒu jǐ kǒu rén? Wǒ jiā yǒu sì kǒu rén.',
          meaning: 'How many people are in your family? There are four people in my family.',
        },
      },
      {
        title: 'Aspect Particle "了" Indicating New State (Age)',
        pattern: 'Subject + Number + 岁 + 了',
        wordOrder: ['Subject', 'Age Number', '岁 (years old)', '了 (now)'],
        explanation:
          'Sentence-final "了" (le) indicates a change or current updated state, commonly used when stating someone’s age.',
        example: {
          hanzi: '她女儿今年十岁了。',
          pinyin: "Tā nǚ'ér jīnnián shí suì le.",
          meaning: 'Her daughter is ten years old this year.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Family Size',
        lines: [
          { speaker: 'A', hanzi: '你家有几口人？', pinyin: 'Nǐ jiā yǒu jǐ kǒu rén?', meaning: 'How many people are in your family?' },
          { speaker: 'B', hanzi: '我家有三口人：爸爸、妈妈和我。', pinyin: 'Wǒ jiā yǒu sān kǒu rén: bàba, māma hé wǒ.', meaning: 'There are three people: dad, mom, and me.' },
        ],
      },
      {
        title: 'Scenario 2: Asking Children’s Ages',
        lines: [
          { speaker: 'A', hanzi: '你的女儿几岁了？', pinyin: "Nǐ de nǚ'ér jǐ suì le?", meaning: 'How old is your daughter?' },
          { speaker: 'B', hanzi: '她今年五岁了。', pinyin: 'Tā jīnnián wǔ suì le.', meaning: 'She is five years old this year.' },
          { speaker: 'A', hanzi: '你的儿子呢？', pinyin: 'Nǐ de érzi ne?', meaning: 'What about your son?' },
          { speaker: 'B', hanzi: '我儿子八岁了。', pinyin: 'Wǒ érzi bā suì le.', meaning: 'My son is eight years old.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L4-1',
        audioHanzi: '你家有几口人？— 我家有四口人：爸爸、妈妈、女儿和儿子。',
        audioPinyin: "Nǐ jiā yǒu jǐ kǒu rén? — Wǒ jiā yǒu sì kǒu rén: bàba, māma, nǚ'ér hé érzi.",
        audioMeaning: 'How many people are in your family? — Four: dad, mom, daughter, and son.',
        question: 'How many people are in Speaker B’s family?',
        options: ['3 people', '4 people', '5 people', '6 people'],
        correctIndex: 1,
        explanation: '"四口人" (sì kǒu rén) means "four family members."',
      },
      {
        id: 'L4-2',
        audioHanzi: '王老师的女儿几岁了？— 她女儿今年六岁了。',
        audioPinyin: "Wáng lǎoshī de nǚ'ér jǐ suì le? — Tā nǚ'ér jīnnián liù suì le.",
        audioMeaning: 'How old is Teacher Wang’s daughter? — She is six years old this year.',
        question: 'How old is Teacher Wang’s daughter this year?',
        options: ['4 years old', '5 years old', '6 years old', '8 years old'],
        correctIndex: 2,
        explanation: '"六岁了" (liù suì le) means "six years old."',
      },
    ],
  },
  {
    lesson: 5,
    title: 'Lesson 5: 她今年多大 — How Old Is She This Year?',
    theme: 'Asking age with "多大" & numbers 1–7',
    grammar: [
      {
        title: 'Asking Age with "多大" vs. "几岁"',
        pattern: 'Subject + (今年) + 多大 (了)？',
        wordOrder: ['Subject', 'Time (今年)', '多大 (how old)', '了 (optional)'],
        explanation:
          '"几岁" is used for young children under 10, while "多大" (duō dà) asks the age of teens and adults. Note that "是" is omitted when stating age.',
        example: {
          hanzi: '你今年多大？我今年二十三岁。',
          pinyin: 'Nǐ jīnnián duō dà? Wǒ jīnnián èrshísān suì.',
          meaning: 'How old are you this year? I am 23 years old this year.',
        },
      },
      {
        title: 'Forming Chinese Numbers (1–99)',
        pattern: '一、二、三、四、五、六、七  |  Tens + 十 + Ones',
        wordOrder: ['Tens Digit (二)', '十 (ten)', 'Ones Digit (五)'],
        explanation:
          'Chinese numbers combine logically: 11–19 is "十 + digit" (十三 = 13), and 20–99 is "digit + 十 + digit" (二十五 = 25).',
        example: {
          hanzi: '我爸爸今年五十四岁。',
          pinyin: 'Wǒ bàba jīnnián wǔshísì suì.',
          meaning: 'My father is 54 years old this year.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Asking a Teacher’s Age',
        lines: [
          { speaker: 'A', hanzi: '李老师今年多大了？', pinyin: 'Lǐ lǎoshī jīnnián duō dà le?', meaning: 'How old is Teacher Li this year?' },
          { speaker: 'B', hanzi: '她今年三十六岁了。', pinyin: 'Tā jīnnián sānshíliù suì le.', meaning: 'She is 36 years old this year.' },
          { speaker: 'A', hanzi: '她的女儿呢？', pinyin: "Tā de nǚ'ér ne?", meaning: 'And her daughter?' },
          { speaker: 'B', hanzi: '她女儿今年七岁。', pinyin: "Tā nǚ'ér jīnnián qī suì.", meaning: 'Her daughter is 7 years old this year.' },
        ],
      },
      {
        title: 'Scenario 2: Classmates’ Ages',
        lines: [
          { speaker: 'A', hanzi: '你今年多大？', pinyin: 'Nǐ jīnnián duō dà?', meaning: 'How old are you this year?' },
          { speaker: 'B', hanzi: '我今年二十一岁。你呢？', pinyin: 'Wǒ jīnnián èrshíyī suì. Nǐ ne?', meaning: 'I am 21 this year. How about you?' },
          { speaker: 'A', hanzi: '我今年二十二岁。', pinyin: "Wǒ jīnnián èrshí'èr suì.", meaning: 'I am 22 this year.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L5-1',
        audioHanzi: '你今年多大？— 我今年二十五岁，我妹妹今年十七岁。',
        audioPinyin: 'Nǐ jīnnián duō dà? — Wǒ jīnnián èrshíwǔ suì, wǒ mèimei jīnnián shíqī suì.',
        audioMeaning: 'How old are you? — I am 25, and my younger sister is 17.',
        question: 'How old is Speaker B this year?',
        options: ['17 years old', '23 years old', '25 years old', '27 years old'],
        correctIndex: 2,
        explanation: '"二十五岁" (èrshíwǔ suì) means "25 years old."',
      },
      {
        id: 'L5-2',
        audioHanzi: '张老师今年四十三岁，他儿子今年十四岁。',
        audioPinyin: 'Zhāng lǎoshī jīnnián sìshísān suì, tā érzi jīnnián shísì suì.',
        audioMeaning: 'Teacher Zhang is 43 this year, and his son is 14.',
        question: 'How old is Teacher Zhang’s son?',
        options: ['14 years old', '34 years old', '41 years old', '43 years old'],
        correctIndex: 0,
        explanation: '"他儿子今年十四岁" means his son is 14 years old.',
      },
    ],
  },
  {
    lesson: 6,
    title: 'Lesson 6: 我会说汉语 — I Can Speak Chinese',
    theme: 'Numbers 8–10, modal verb "会" (learned skill) & adjective predicates with "很"',
    grammar: [
      {
        title: 'Modal Verb "会" (Learned Ability)',
        pattern: 'Subject + 会 / 不会 + Verb + Object',
        wordOrder: ['Subject', '会 / 不会 (can / cannot)', 'Verb (说 / 做 / 写)', 'Object'],
        explanation:
          '"会" (huì) expresses an ability acquired through learning or practice (speaking a language, writing characters, cooking). Negate it with "不会" (bú huì).',
        example: {
          hanzi: '我会说汉语，但是不会写汉字。',
          pinyin: 'Wǒ huì shuō Hànyǔ, dànshì bú huì xiě Hànzì.',
          meaning: 'I can speak Chinese, but I cannot write Chinese characters.',
        },
      },
      {
        title: 'Adjective Predicate Sentences with "很"',
        pattern: 'Subject + 很 + Adjective',
        wordOrder: ['Subject', '很 (very)', 'Adjective (好吃 / 好 / 大)'],
        explanation:
          'Never use "是" directly before an adjective in Chinese. Instead, place a degree adverb such as "很" (hěn) before the adjective.',
        example: {
          hanzi: '中国菜很好吃。',
          pinyin: 'Zhōngguó cài hěn hǎochī.',
          meaning: 'Chinese food is very delicious.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Speaking & Writing Chinese',
        lines: [
          { speaker: 'A', hanzi: '你会说汉语吗？', pinyin: 'Nǐ huì shuō Hànyǔ ma?', meaning: 'Can you speak Chinese?' },
          { speaker: 'B', hanzi: '我会说汉语。', pinyin: 'Wǒ huì shuō Hànyǔ.', meaning: 'I can speak Chinese.' },
          { speaker: 'A', hanzi: '你会写汉字吗？', pinyin: 'Nǐ huì xiě Hànzì ma?', meaning: 'Can you write Chinese characters?' },
          { speaker: 'B', hanzi: '我会写，但是写得不多。', pinyin: 'Wǒ huì xiě, dànshì xiě de bù duō.', meaning: 'I can write, though not very many yet.' },
        ],
      },
      {
        title: 'Scenario 2: Cooking Chinese Food',
        lines: [
          { speaker: 'A', hanzi: '中国菜好吃吗？', pinyin: 'Zhōngguó cài hǎochī ma?', meaning: 'Is Chinese food delicious?' },
          { speaker: 'B', hanzi: '中国菜很好吃！', pinyin: 'Zhōngguó cài hěn hǎochī!', meaning: 'Chinese food is very delicious!' },
          { speaker: 'A', hanzi: '你会做中国菜吗？', pinyin: 'Nǐ huì zuò Zhōngguó cài ma?', meaning: 'Can you cook Chinese food?' },
          { speaker: 'B', hanzi: '我不会做，我妈妈会做。', pinyin: 'Wǒ bú huì zuò, wǒ māma huì zuò.', meaning: 'I don’t know how to cook it, but my mom can.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L6-1',
        audioHanzi: '你会做中国菜吗？— 我不会做，但是我妈妈很会做。',
        audioPinyin: 'Nǐ huì zuò Zhōngguó cài ma? — Wǒ bú huì zuò, dànshì wǒ māma hěn huì zuò.',
        audioMeaning: 'Can you cook Chinese food? — I cannot, but my mom cooks it very well.',
        question: 'Who knows how to cook Chinese food?',
        options: ['Speaker A', 'Speaker B', 'Speaker B’s mother', 'Nobody'],
        correctIndex: 2,
        explanation: 'Speaker B says "我不会做，但是我妈妈很会做" (My mom cooks it very well).',
      },
      {
        id: 'L6-2',
        audioHanzi: '我会说汉语，也会写汉字。',
        audioPinyin: 'Wǒ huì shuō Hànyǔ, yě huì xiě Hànzì.',
        audioMeaning: 'I can speak Chinese, and I can also write Chinese characters.',
        question: 'What can the speaker do?',
        options: [
          'Only speak Chinese',
          'Only write Chinese characters',
          'Neither speak nor write',
          'Both speak Chinese and write Chinese characters',
        ],
        correctIndex: 3,
        explanation: '"会说汉语，也会写汉字" means able to both speak Chinese and write characters.',
      },
    ],
  },
  {
    lesson: 7,
    title: 'Lesson 7: 今天几号 — What Is Today’s Date?',
    theme: 'Dates, days of the week, asking "怎么" (how) & verb "去" (to go)',
    grammar: [
      {
        title: 'Expressing Month, Date & Day of the Week',
        pattern: 'Month (X月) + Date (Y号) + Day of Week (星期Z)',
        wordOrder: ['Time (今天)', 'Month (九月)', 'Date (一号)', 'Weekday (星期三)'],
        explanation:
          'Chinese orders dates from largest unit to smallest: Year → Month (月) → Day (号/日) → Weekday (星期一 to 星期六; Sunday is 星期天 or 星期日).',
        example: {
          hanzi: '今天九月一号，星期三。',
          pinyin: 'Jīntiān jiǔ yuè yī hào, xīngqīsān.',
          meaning: 'Today is Wednesday, September 1st.',
        },
      },
      {
        title: 'Asking Method with "怎么" (How)',
        pattern: 'Topic / Subject + 怎么 + Verb？',
        wordOrder: ['Topic (这个字)', '怎么 (how)', 'Verb (读 / 写)'],
        explanation:
          'Place "怎么" (zěnme) directly before a verb to ask how an action is performed (how to read, how to write, how to go).',
        example: {
          hanzi: '这个汉字怎么读？怎么写？',
          pinyin: 'Zhège Hànzì zěnme dú? Zěnme xiě?',
          meaning: 'How do you read this character? How do you write it?',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Asking Today’s Date & Weekday',
        lines: [
          { speaker: 'A', hanzi: '请问，今天几月几号？', pinyin: 'Qǐngwèn, jīntiān jǐ yuè jǐ hào?', meaning: 'Excuse me, what is today’s date?' },
          { speaker: 'B', hanzi: '今天九月一号。', pinyin: 'Jīntiān jiǔ yuè yī hào.', meaning: 'Today is September 1st.' },
          { speaker: 'A', hanzi: '今天星期几？', pinyin: 'Jīntiān xīngqī jǐ?', meaning: 'What day of the week is today?' },
          { speaker: 'B', hanzi: '今天星期三。', pinyin: 'Jīntiān xīngqīsān.', meaning: 'Today is Wednesday.' },
        ],
      },
      {
        title: 'Scenario 2: Reading Characters & Tomorrow’s Plan',
        lines: [
          { speaker: 'A', hanzi: '老师，这个字怎么读？', pinyin: 'Lǎoshī, zhège zì zěnme dú?', meaning: 'Teacher, how is this character pronounced?' },
          { speaker: 'B', hanzi: '这个字读 "qù"。你明天去哪儿？', pinyin: 'Zhège zì dú "qù". Nǐ míngtiān qù nǎr?', meaning: 'It is pronounced "qù." Where are you going tomorrow?' },
          { speaker: 'A', hanzi: '明天我去学校。', pinyin: 'Míngtiān wǒ qù xuéxiào.', meaning: 'Tomorrow I am going to school.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L7-1',
        audioHanzi: '今天星期三，明天星期四，昨天是星期二。',
        audioPinyin: "Jīntiān xīngqīsān, míngtiān xīngqīsì, zuótiān shì xīngqī'èr.",
        audioMeaning: 'Today is Wednesday, tomorrow is Thursday, yesterday was Tuesday.',
        question: 'What day of the week is tomorrow?',
        options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        correctIndex: 3,
        explanation: '"明天星期四" (míngtiān xīngqīsì) means "Tomorrow is Thursday."',
      },
      {
        id: 'L7-2',
        audioHanzi: '请问，这个汉字怎么读？— 这个字读 "yī"。',
        audioPinyin: 'Qǐngwèn, zhège Hànzì zěnme dú? — Zhège zì dú "yī".',
        audioMeaning: 'Excuse me, how do you read this character? — It is read "yī."',
        question: 'What is Speaker A asking about?',
        options: [
          'How to read a Chinese character',
          'How to cook a dish',
          'What day of the week it is',
          'Directions to school',
        ],
        correctIndex: 0,
        explanation: '"怎么读" (zěnme dú) asks how a character is pronounced.',
      },
    ],
  },
  {
    lesson: 8,
    title: 'Lesson 8: 我想喝茶 — I Would Like Some Tea',
    theme: 'Expressing wishes with "想", food & drinks, and serial verb phrases',
    grammar: [
      {
        title: 'Expressing Desires with "想" (Would Like To)',
        pattern: 'Subject + 想 / 不想 + Verb + Object',
        wordOrder: ['Subject', '想 (want to)', 'Verb (喝 / 吃 / 去)', 'Object'],
        explanation:
          'Place "想" (xiǎng) before a verb to express a wish or plan ("want to / would like to"). Negate with "不想" (bù xiǎng).',
        example: {
          hanzi: '我想喝茶，我想吃米饭。',
          pinyin: 'Wǒ xiǎng hē chá, wǒ xiǎng chī mǐfàn.',
          meaning: 'I would like to drink tea, and I want to eat rice.',
        },
      },
      {
        title: 'Serial Verb Construction: "去 + Place + Action"',
        pattern: 'Subject + (Time) + 去 + Place + Verb + Object',
        wordOrder: ['Subject', 'Time (下午)', '去 + Place', 'Purpose Action'],
        explanation:
          'To say "go somewhere to do something," connect "去 + place" directly to the action verb without any extra preposition.',
        example: {
          hanzi: '下午我去学校看书。',
          pinyin: 'Xiàwǔ wǒ qù xuéxiào kànshū.',
          meaning: 'In the afternoon I go to school to read books.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Ordering Food & Drinks',
        lines: [
          { speaker: 'A', hanzi: '你想喝什么？', pinyin: 'Nǐ xiǎng hē shénme?', meaning: 'What would you like to drink?' },
          { speaker: 'B', hanzi: '我想喝茶。', pinyin: 'Wǒ xiǎng hē chá.', meaning: 'I would like to drink tea.' },
          { speaker: 'A', hanzi: '你想吃什么？', pinyin: 'Nǐ xiǎng chī shénme?', meaning: 'What would you like to eat?' },
          { speaker: 'B', hanzi: '我想吃米饭和中国菜。', pinyin: 'Wǒ xiǎng chī mǐfàn hé Zhōngguó cài.', meaning: 'I want to eat rice and Chinese dishes.' },
        ],
      },
      {
        title: 'Scenario 2: Afternoon Plans',
        lines: [
          { speaker: 'A', hanzi: '下午你想去哪儿？', pinyin: 'Xiàwǔ nǐ xiǎng qù nǎr?', meaning: 'Where do you want to go this afternoon?' },
          { speaker: 'B', hanzi: '下午我想去商店买东西。你呢？', pinyin: 'Xiàwǔ wǒ xiǎng qù shāngdiàn mǎi dōngxi. Nǐ ne?', meaning: 'This afternoon I want to go shopping at the store. And you?' },
          { speaker: 'A', hanzi: '我去学校看书。', pinyin: 'Wǒ qù xuéxiào kànshū.', meaning: 'I am going to school to read.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L8-1',
        audioHanzi: '下午你想做什么？— 下午我想去学校看书。',
        audioPinyin: 'Xiàwǔ nǐ xiǎng zuò shénme? — Xiàwǔ wǒ xiǎng qù xuéxiào kànshū.',
        audioMeaning: 'What do you want to do this afternoon? — Go to school to read.',
        question: 'Where does Speaker B want to go this afternoon?',
        options: ['Go to the store', 'Go to school to read', 'Go home to cook', 'Go to the hospital'],
        correctIndex: 1,
        explanation: '"去学校看书" (qù xuéxiào kànshū) means "go to school to read books."',
      },
      {
        id: 'L8-2',
        audioHanzi: '你想吃米饭吗？— 不想，我想喝茶。',
        audioPinyin: 'Nǐ xiǎng chī mǐfàn ma? — Bù xiǎng, wǒ xiǎng hē chá.',
        audioMeaning: 'Do you want to eat rice? — No, I want to drink tea.',
        question: 'What does Speaker B want to do?',
        options: ['Eat rice', 'Drink tea', 'Buy books', 'Go to sleep'],
        correctIndex: 1,
        explanation: 'Speaker B declines rice ("不想") and says "我想喝茶" (I want to drink tea).',
      },
    ],
  },
  {
    lesson: 9,
    title: 'Lesson 9: 这个杯子多少钱 — How Much Is This Cup?',
    theme: 'Shopping, asking prices with "多少钱", measure word "个" & "这 / 那"',
    grammar: [
      {
        title: 'Asking Prices with "多少钱" & Currency Unit "块"',
        pattern: 'Item + 多少钱？  |  Number + 块 (+ 钱)',
        wordOrder: ['Item (这个杯子)', '多少 (how much)', '钱 (money)'],
        explanation:
          '"多少" (duōshao) asks about larger quantities or prices. In spoken Chinese, the currency unit yuan (RMB) is called "块" (kuài).',
        example: {
          hanzi: '这个杯子二十八块钱。',
          pinyin: 'Zhège bēizi èrshíbā kuài qián.',
          meaning: 'This cup costs 28 yuan.',
        },
      },
      {
        title: 'Demonstratives "这 / 那" with Measure Word "个"',
        pattern: '这 / 那 + (Number) + 个 + Noun',
        wordOrder: ['这 (this) / 那 (that)', 'Measure Word (个)', 'Noun (杯子 / 人)'],
        explanation:
          'When placing "这" (zhè — this) or "那" (nà — that) before a noun, insert a measure word (most commonly "个"): 这个杯子 (this cup), 那个杯子 (that cup).',
        example: {
          hanzi: '我想买那个小杯子。',
          pinyin: 'Wǒ xiǎng mǎi nàge xiǎo bēizi.',
          meaning: 'I want to buy that small cup.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Buying a Cup at a Shop',
        lines: [
          { speaker: 'A', hanzi: '你好！请问这个杯子多少钱？', pinyin: 'Nǐ hǎo! Qǐngwèn zhège bēizi duōshao qián?', meaning: 'Hello! Excuse me, how much is this cup?' },
          { speaker: 'B', hanzi: '这个杯子二十八块钱。', pinyin: 'Zhège bēizi èrshíbā kuài qián.', meaning: 'This cup is 28 yuan.' },
          { speaker: 'A', hanzi: '那个小杯子多少钱？', pinyin: 'Nàge xiǎo bēizi duōshao qián?', meaning: 'How much is that small cup?' },
          { speaker: 'B', hanzi: '那个十八块钱。', pinyin: 'Nàge shíbā kuài qián.', meaning: 'That one is 18 yuan.' },
        ],
      },
      {
        title: 'Scenario 2: Pointing Out Things Nearby & Far',
        lines: [
          { speaker: 'A', hanzi: '那是什么？', pinyin: 'Nà shì shénme?', meaning: 'What is that?' },
          { speaker: 'B', hanzi: '那是一只小猫，很可爱！', pinyin: "Nà shì yì zhī xiǎo māo, hěn kě'ài!", meaning: 'That is a little cat, very cute!' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L9-1',
        audioHanzi: '这个大杯子三十块，那个小杯子十八块。我要买小的。',
        audioPinyin: 'Zhège dà bēizi sānshí kuài, nàge xiǎo bēizi shíbā kuài. Wǒ yào mǎi xiǎo de.',
        audioMeaning: 'This big cup is 30 yuan, that small cup is 18 yuan. I will buy the small one.',
        question: 'How much will the speaker pay for the chosen cup?',
        options: ['18 yuan', '20 yuan', '28 yuan', '30 yuan'],
        correctIndex: 0,
        explanation: 'The speaker chooses the small cup ("我要买小的"), priced at "十八块" (18 yuan).',
      },
      {
        id: 'L9-2',
        audioHanzi: '请问，你们商店有杯子吗？— 有，这儿有很多杯子。',
        audioPinyin: 'Qǐngwèn, nǐmen shāngdiàn yǒu bēizi ma? — Yǒu, zhèr yǒu hěn duō bēizi.',
        audioMeaning: 'Excuse me, does your store have cups? — Yes, there are many cups here.',
        question: 'What is Speaker A looking to buy?',
        options: ['Books', 'Cups', 'Clothes', 'Apples'],
        correctIndex: 1,
        explanation: '"杯子" (bēizi) means "cup / glass."',
      },
    ],
  },
  {
    lesson: 10,
    title: 'Lesson 10: 小猫在椅子下面 — The Kitten Is Under the Chair',
    theme: 'Location verb "在", asking "在哪儿" (where) & position words',
    grammar: [
      {
        title: 'Expressing Location with Verb "在"',
        pattern: 'Person / Object + 在 + Location / Position',
        wordOrder: ['Subject (Person / Object)', '在 (is at)', 'Location (哪儿 / 这儿 / 椅子下面)'],
        explanation:
          '"在" (zài) acts as the main verb meaning "to be located at/in/on." Ask where something is using "在哪儿？" (zài nǎr — where?).',
        example: {
          hanzi: '小狗在哪儿？小狗在椅子下面。',
          pinyin: 'Xiǎo gǒu zài nǎr? Xiǎo gǒu zài yǐzi xiàmiàn.',
          meaning: 'Where is the puppy? The puppy is under the chair.',
        },
      },
      {
        title: 'Reference Noun + Position Word',
        pattern: 'Noun + 上面 / 下面 / 前面 / 后面',
        wordOrder: ['Reference Object (椅子 / 学校)', 'Position Word (上面 / 下面 / 前面 / 后面)'],
        explanation:
          'Unlike English ("under the chair", "behind the school"), Chinese places the position word AFTER the reference noun: 椅子下面 (chair’s underside), 学校后面 (school’s back).',
        example: {
          hanzi: '商店在学校前面，医院在学校后面。',
          pinyin: 'Shāngdiàn zài xuéxiào qiánmiàn, yīyuàn zài xuéxiào hòumiàn.',
          meaning: 'The store is in front of the school; the hospital is behind the school.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Finding Pets at Home',
        lines: [
          { speaker: 'A', hanzi: '小猫在哪儿？', pinyin: 'Xiǎo māo zài nǎr?', meaning: 'Where is the kitten?' },
          { speaker: 'B', hanzi: '小猫在那儿，在椅子上面。', pinyin: 'Xiǎo māo zài nàr, zài yǐzi shàngmiàn.', meaning: 'The kitten is over there, on top of the chair.' },
          { speaker: 'A', hanzi: '小狗呢？', pinyin: 'Xiǎo gǒu ne?', meaning: 'What about the puppy?' },
          { speaker: 'B', hanzi: '小狗在椅子下面。', pinyin: 'Xiǎo gǒu zài yǐzi xiàmiàn.', meaning: 'The puppy is under the chair.' },
        ],
      },
      {
        title: 'Scenario 2: Asking Store Location',
        lines: [
          { speaker: 'A', hanzi: '请问，商店在哪儿？', pinyin: 'Qǐngwèn, shāngdiàn zài nǎr?', meaning: 'Excuse me, where is the store?' },
          { speaker: 'B', hanzi: '商店在学校后面。', pinyin: 'Shāngdiàn zài xuéxiào hòumiàn.', meaning: 'The store is behind the school.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L10-1',
        audioHanzi: '小猫在椅子上面，小狗在椅子下面。',
        audioPinyin: 'Xiǎo māo zài yǐzi shàngmiàn, xiǎo gǒu zài yǐzi xiàmiàn.',
        audioMeaning: 'The kitten is on the chair, and the puppy is under the chair.',
        question: 'Where is the puppy?',
        options: ['On top of the chair', 'Under the chair', 'In front of the chair', 'Behind the chair'],
        correctIndex: 1,
        explanation: '"小狗在椅子下面" means the puppy is under the chair ("下面" = under/below).',
      },
      {
        id: 'L10-2',
        audioHanzi: '前面那个人是谁？— 他是我的汉语老师。',
        audioPinyin: 'Qiánmiàn nàge rén shì shéi? — Tā shì wǒ de Hànyǔ lǎoshī.',
        audioMeaning: 'Who is that person in front? — He is my Chinese teacher.',
        question: 'Where is the teacher located?',
        options: ['Behind', 'Inside', 'In front', 'Below'],
        correctIndex: 2,
        explanation: '"前面" (qiánmiàn) means "in front."',
      },
    ],
  },
  {
    lesson: 11,
    title: 'Lesson 11: 桌子上面有什么 — What Is on the Table?',
    theme: 'Existence "Place + 有", conjunction "和", permission "能" & workplaces',
    grammar: [
      {
        title: 'Existence with "有" & Conjunction "和"',
        pattern: 'Place / Position + 有 + Noun A + 和 + Noun B',
        wordOrder: ['Place (桌子上面)', '有 (there is)', 'Noun A', '和 (and)', 'Noun B'],
        explanation:
          'Use "Place + 有 + Item" to say "There is [item] at [place]." "和" (hé — and) joins nouns or noun phrases, never full clauses.',
        example: {
          hanzi: '桌子上面有一台电脑和三本书。',
          pinyin: 'Zhuōzi shàngmiàn yǒu yì tái diànnǎo hé sān běn shū.',
          meaning: 'On the table there is a computer and three books.',
        },
      },
      {
        title: 'Permission with "能" & Working at a Location "在 + Place + 工作"',
        pattern: 'Subject + 能 + Verb + 吗？  |  Subject + 在 + Place + Verb',
        wordOrder: ['Subject', '在 + Place (在医院)', 'Verb (工作)'],
        explanation:
          '"能" (néng) asks permission or capability ("Can I...?"). When saying where someone does something, "在 + place" MUST come BEFORE the verb (在医院工作 = work at a hospital).',
        example: {
          hanzi: '我能坐这儿吗？我爸爸在医院工作。',
          pinyin: 'Wǒ néng zuò zhèr ma? Wǒ bàba zài yīyuàn gōngzuò.',
          meaning: 'May I sit here? My dad works at a hospital.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Asking Permission to Sit & Items on Desk',
        lines: [
          { speaker: 'A', hanzi: '请问，我能坐这儿吗？', pinyin: 'Qǐngwèn, wǒ néng zuò zhèr ma?', meaning: 'Excuse me, may I sit here?' },
          { speaker: 'B', hanzi: '请坐！', pinyin: 'Qǐng zuò!', meaning: 'Please have a seat!' },
          { speaker: 'A', hanzi: '桌子上面有什么？', pinyin: 'Zhuōzi shàngmiàn yǒu shénme?', meaning: 'What is on the table?' },
          { speaker: 'B', hanzi: '有一个电脑和两本汉语书。', pinyin: 'Yǒu yí gè diànnǎo hé liǎng běn Hànyǔ shū.', meaning: 'There is a computer and two Chinese books.' },
        ],
      },
      {
        title: 'Scenario 2: Asking About Workplace',
        lines: [
          { speaker: 'A', hanzi: '你儿子在哪儿工作？', pinyin: 'Nǐ érzi zài nǎr gōngzuò?', meaning: 'Where does your son work?' },
          { speaker: 'B', hanzi: '他在医院工作，他是医生。', pinyin: 'Tā zài yīyuàn gōngzuò, tā shì yīshēng.', meaning: 'He works at a hospital; he is a doctor.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L11-1',
        audioHanzi: '你在哪儿工作？— 我在医院工作，我是医生。',
        audioPinyin: 'Nǐ zài nǎr gōngzuò? — Wǒ zài yīyuàn gōngzuò, wǒ shì yīshēng.',
        audioMeaning: 'Where do you work? — I work at a hospital; I am a doctor.',
        question: 'Where does Speaker B work?',
        options: ['At a school', 'At a shop', 'At a hospital', 'At home'],
        correctIndex: 2,
        explanation: '"在医院工作" (zài yīyuàn gōngzuò) means "work at a hospital."',
      },
      {
        id: 'L11-2',
        audioHanzi: '桌子上面有电脑和书，椅子上面有一只小猫。',
        audioPinyin: 'Zhuōzi shàngmiàn yǒu diànnǎo hé shū, yǐzi shàngmiàn yǒu yì zhī xiǎo māo.',
        audioMeaning: 'On the table are a computer and books; on the chair is a kitten.',
        question: 'What items are on the table?',
        options: ['Cups and tea', 'Computer and books', 'Kitten and puppy', 'Fruit and water'],
        correctIndex: 1,
        explanation: '"桌子上面有电脑和书" means a computer ("电脑") and books ("书") are on the table.',
      },
    ],
  },
  {
    lesson: 12,
    title: 'Lesson 12: 现在几点 — What Time Is It Now?',
    theme: 'Telling clock time with "点 / 分", asking "什么时候" (when) & time adverbs',
    grammar: [
      {
        title: 'Telling Clock Time with "点" (Hour) & "分" (Minute)',
        pattern: '现在 + 几点 (几分)？  |  X点 (Y分)',
        wordOrder: ['Period (上午/中午/下午)', 'Hour (八点)', 'Minute (二十分)'],
        explanation:
          '"点" (diǎn) means o’clock and "分" (fēn) means minutes. Place the time of day (上午 morning, 中午 noon, 下午 afternoon) BEFORE the hour.',
        example: {
          hanzi: '现在上午十点十分。',
          pinyin: 'Xiànzài shàngwǔ shí diǎn shí fēn.',
          meaning: 'It is 10:10 AM now.',
        },
      },
      {
        title: 'Time Expressions Before Verbs & "什么时候" (When)',
        pattern: 'Subject + Time (or 什么时候) + Verb + Object',
        wordOrder: ['Subject (我们)', 'Time (中午十二点)', 'Verb (吃饭 / 回家)'],
        explanation:
          'Time words (现在, 中午, 五点) and the question phrase "什么时候" (shénme shíhou — when) always go BEFORE the verb, never at the end of the sentence.',
        example: {
          hanzi: '你什么时候回家？我下午五点回家。',
          pinyin: 'Nǐ shénme shíhou huí jiā? Wǒ xiàwǔ wǔ diǎn huí jiā.',
          meaning: 'When are you going home? I go home at 5 PM.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Asking Lunchtime',
        lines: [
          { speaker: 'A', hanzi: '现在几点？', pinyin: 'Xiànzài jǐ diǎn?', meaning: 'What time is it now?' },
          { speaker: 'B', hanzi: '现在十一点半。', pinyin: 'Xiànzài shíyī diǎn bàn.', meaning: 'It is 11:30 now.' },
          { speaker: 'A', hanzi: '我们几点吃饭？', pinyin: 'Wǒmen jǐ diǎn chīfàn?', meaning: 'What time do we eat?' },
          { speaker: 'B', hanzi: '中午十二点吃饭。', pinyin: "Zhōngwǔ shí'èr diǎn chīfàn.", meaning: 'We eat at 12 noon.' },
        ],
      },
      {
        title: 'Scenario 2: Movie Schedule',
        lines: [
          { speaker: 'A', hanzi: '你什么时候去看电影？', pinyin: 'Nǐ shénme shíhou qù kàn diànyǐng?', meaning: 'When are you going to watch the movie?' },
          { speaker: 'B', hanzi: '下午四点十分。', pinyin: 'Xiàwǔ sì diǎn shí fēn.', meaning: 'At 4:10 PM.' },
          { speaker: 'A', hanzi: '你住在北京吗？', pinyin: 'Nǐ zhù zài Běijīng ma?', meaning: 'Do you live in Beijing?' },
          { speaker: 'B', hanzi: '对，我住在这儿三天。', pinyin: 'Duì, wǒ zhù zài zhèr sān tiān.', meaning: 'Yes, I am staying here for three days.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L12-1',
        audioHanzi: '现在上午九点二十分，我们中午十二点吃饭。',
        audioPinyin: "Xiànzài shàngwǔ jiǔ diǎn èrshí fēn, wǒmen zhōngwǔ shí'èr diǎn chīfàn.",
        audioMeaning: 'It is 9:20 AM now; we eat lunch at 12 noon.',
        question: 'What time is it right now?',
        options: ['9:20', '9:12', '12:00', '10:20'],
        correctIndex: 0,
        explanation: '"九点二十分" (jiǔ diǎn èrshí fēn) means 9:20.',
      },
      {
        id: 'L12-2',
        audioHanzi: '爸爸什么时候回家？— 下午五点回家。',
        audioPinyin: 'Bàba shénme shíhou huí jiā? — Xiàwǔ wǔ diǎn huí jiā.',
        audioMeaning: 'When does Dad come home? — At 5 PM.',
        question: 'What time does Dad come home?',
        options: ['5:00 AM', '12:00 PM', '4:00 PM', '5:00 PM'],
        correctIndex: 3,
        explanation: '"下午五点回家" means coming home at 5:00 PM.',
      },
    ],
  },
  {
    lesson: 13,
    title: 'Lesson 13: 明天天气怎么样 — How Is Tomorrow’s Weather?',
    theme: 'Asking condition with "怎么样", exclamation "太…了" & polite titles',
    grammar: [
      {
        title: 'Asking Condition or Opinion with "怎么样"',
        pattern: 'Subject (Weather / Thing / Situation) + 怎么样？',
        wordOrder: ['Subject (明天天气)', '怎么样 (how is it?)'],
        explanation:
          'Place "怎么样" (zěnmeyàng) at the end of a sentence to ask about the state, condition, or someone’s opinion of weather, health, or things.',
        example: {
          hanzi: '明天天气怎么样？明天不冷也不热。',
          pinyin: 'Míngtiān tiānqì zěnmeyàng? Míngtiān bù lěng yě bú rè.',
          meaning: 'How is the weather tomorrow? Tomorrow is neither cold nor hot.',
        },
      },
      {
        title: 'Exclamations with "太 + Adjective + 了"',
        pattern: 'Subject + 太 + Adjective + 了！',
        wordOrder: ['Subject (今天)', '太 (too / so)', 'Adjective (热 / 冷 / 好)', '了'],
        explanation:
          '"太…了" (tài... le) expresses high degree ("too hot!", "so great!"). Note that the negative form "不太 + Adjective" (not very...) omits "了".',
        example: {
          hanzi: '今天太热了！多吃水果吧。',
          pinyin: 'Jīntiān tài rè le! Duō chī shuǐguǒ ba.',
          meaning: 'It is way too hot today! Eat plenty of fruit.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Today’s & Tomorrow’s Weather',
        lines: [
          { speaker: 'A', hanzi: '今天天气怎么样？', pinyin: 'Jīntiān tiānqì zěnmeyàng?', meaning: 'How is the weather today?' },
          { speaker: 'B', hanzi: '今天太冷了，而且下雨了。', pinyin: 'Jīntiān tài lěng le, érqiě xiàyǔ le.', meaning: 'It is too cold today, and it is raining.' },
          { speaker: 'A', hanzi: '明天会下雨吗？', pinyin: 'Míngtiān huì xiàyǔ ma?', meaning: 'Will it rain tomorrow?' },
          { speaker: 'B', hanzi: '明天不会下雨，天气很好。', pinyin: 'Míngtiān bú huì xiàyǔ, tiānqì hěn hǎo.', meaning: 'It won’t rain tomorrow; the weather will be great.' },
        ],
      },
      {
        title: 'Scenario 2: Welcoming Guests Politely',
        lines: [
          { speaker: 'A', hanzi: '王先生，李小姐今天会来吗？', pinyin: 'Wáng xiānsheng, Lǐ xiǎojiě jīntiān huì lái ma?', meaning: 'Mr. Wang, will Miss Li come today?' },
          { speaker: 'B', hanzi: '她下午来。请吃一点儿水果！', pinyin: 'Tā xiàwǔ lái. Qǐng chī yìdiǎnr shuǐguǒ!', meaning: 'She will come this afternoon. Please have some fruit!' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L13-1',
        audioHanzi: '昨天天气太热了，今天下雨了，很冷。',
        audioPinyin: 'Zuótiān tiānqì tài rè le, jīntiān xiàyǔ le, hěn lěng.',
        audioMeaning: 'Yesterday was too hot; today it rained and is very cold.',
        question: 'What is the weather like today?',
        options: ['Very hot', 'Rainy and cold', 'Mild and sunny', 'Very nice'],
        correctIndex: 1,
        explanation: '"今天下雨了，很冷" means it is raining and very cold today.',
      },
      {
        id: 'L13-2',
        audioHanzi: '李小姐，请来吃一点儿水果。— 谢谢王先生！',
        audioPinyin: 'Lǐ xiǎojiě, qǐng lái chī yìdiǎnr shuǐguǒ. — Xièxie Wáng xiānsheng!',
        audioMeaning: 'Miss Li, please come have some fruit. — Thank you, Mr. Wang!',
        question: 'What is Mr. Wang offering Miss Li?',
        options: ['Rice', 'Chinese dishes', 'Fruit', 'Cake'],
        correctIndex: 2,
        explanation: '"水果" (shuǐguǒ) means "fruit."',
      },
    ],
  },
  {
    lesson: 14,
    title: 'Lesson 14: 他在睡觉呢 — He Is Sleeping Right Now',
    theme: 'Progressive aspect "在…呢", phone greeting "喂" & likes "喜欢 / 爱"',
    grammar: [
      {
        title: 'Ongoing Actions with "在 + Verb + 呢"',
        pattern: 'Subject + (正)在 + Verb + Object + (呢)',
        wordOrder: ['Subject', '在 (currently)', 'Verb (看电视 / 睡觉 / 打电话)', '呢'],
        explanation:
          'Place "在" (zài) before a verb and/or "呢" (ne) at the end to describe an action happening right now ("is doing..."). Negate with "没在 + Verb".',
        example: {
          hanzi: '喂，你在做什么呢？我在看电视呢。',
          pinyin: 'Wèi, nǐ zài zuò shénme ne? Wǒ zài kàn diànshì ne.',
          meaning: 'Hello, what are you doing right now? I am watching TV.',
        },
      },
      {
        title: 'Expressing Likes & Preferences with "喜欢" and "爱"',
        pattern: 'Subject + 喜欢 / 爱 + Noun / Verb Phrase',
        wordOrder: ['Subject', '很 / 非常 (optional)', '喜欢 / 爱 (like / love)', 'Object / Action'],
        explanation:
          '"喜欢" (xǐhuan — like) and "爱" (ài — love) can be followed by nouns (喜欢苹果) or verb phrases (喜欢看书, 爱喝水).',
        example: {
          hanzi: '她很喜欢买漂亮的衣服。',
          pinyin: 'Tā hěn xǐhuan mǎi piàoliang de yīfu.',
          meaning: 'She really likes buying pretty clothes.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: Phone Call Check-In',
        lines: [
          { speaker: 'A', hanzi: '喂，你在做什么呢？', pinyin: 'Wèi, nǐ zài zuò shénme ne?', meaning: 'Hello, what are you doing?' },
          { speaker: 'B', hanzi: '我在看电视呢。你呢？', pinyin: 'Wǒ zài kàn diànshì ne. Nǐ ne?', meaning: 'I am watching TV. How about you?' },
          { speaker: 'A', hanzi: '我在给妈妈打电话。', pinyin: 'Wǒ zài gěi māma dǎ diànhuà.', meaning: 'I am making a phone call to Mom.' },
          { speaker: 'B', hanzi: '他呢？他在睡觉呢。', pinyin: 'Tā ne? Tā zài shuìjiào ne.', meaning: 'And him? He is sleeping.' },
        ],
      },
      {
        title: 'Scenario 2: Favorite Fruit & New Clothes',
        lines: [
          { speaker: 'A', hanzi: '你喜欢吃苹果吗？', pinyin: 'Nǐ xǐhuan chī píngguǒ ma?', meaning: 'Do you like eating apples?' },
          { speaker: 'B', hanzi: '我很爱吃苹果，也喜欢喝水。', pinyin: 'Wǒ hěn ài chī píngguǒ, yě xǐhuan hē shuǐ.', meaning: 'I love eating apples, and I also like drinking water.' },
          { speaker: 'A', hanzi: '你今天买的衣服很漂亮！', pinyin: 'Nǐ jīntiān mǎi de yīfu hěn piàoliang!', meaning: 'The clothes you bought today are very pretty!' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L14-1',
        audioHanzi: '喂，请问王明在吗？— 他在睡觉呢，请下午再打电话吧。',
        audioPinyin: 'Wèi, qǐngwèn Wáng Míng zài ma? — Tā zài shuìjiào ne, qǐng xiàwǔ zài dǎ diànhuà ba.',
        audioMeaning: 'Hello, is Wang Ming there? — He is sleeping; please call again this afternoon.',
        question: 'What is Wang Ming doing right now?',
        options: ['Watching TV', 'Buying clothes', 'Sleeping', 'Eating an apple'],
        correctIndex: 2,
        explanation: '"他在睡觉呢" (tā zài shuìjiào ne) means "He is sleeping right now."',
      },
      {
        id: 'L14-2',
        audioHanzi: '我买了一件新衣服，很漂亮，我非常喜欢。',
        audioPinyin: 'Wǒ mǎi le yí jiàn xīn yīfu, hěn piàoliang, wǒ fēicháng xǐhuan.',
        audioMeaning: 'I bought a new piece of clothing; it is very pretty and I really like it.',
        question: 'How does the speaker feel about the new clothes?',
        options: ['Too expensive', 'Too large', 'Very pretty and loves it', 'Does not like it'],
        correctIndex: 2,
        explanation: '"很漂亮，我非常喜欢" means very pretty and likes it very much.',
      },
    ],
  },
  {
    lesson: 15,
    title: 'Lesson 15: 我是坐飞机来的 — I Came by Airplane',
    theme: 'Emphasis structure "是…的", adverb "都" (all) & modes of transport',
    grammar: [
      {
        title: 'Emphasis Construction "是…的" (Past Time, Manner, Place)',
        pattern: 'Subject + 是 + Manner / Time / Place + Verb + 的',
        wordOrder: ['Subject', '是', 'Transport (坐飞机 / 坐出租车)', 'Verb (来)', '的'],
        explanation:
          '"是…的" (shì... de) highlights HOW, WHEN, or WHERE a completed past action occurred (such as arriving by airplane or taking a taxi).',
        example: {
          hanzi: '我是坐飞机来中国的。',
          pinyin: 'Wǒ shì zuò fēijī lái Zhōngguó de.',
          meaning: 'I came to China by airplane.',
        },
      },
      {
        title: 'Adverb "都" (All / Both) & Small Amount "一点儿"',
        pattern: 'Plural Subject + 都 + Verb / Adjective  |  Verb + 一点儿 + Noun',
        wordOrder: ['Plural Subject (我们)', '都 (all / both)', 'Predicate (很高兴 / 认识他)'],
        explanation:
          '"都" (dōu — all/both) always stands AFTER the subject and BEFORE the verb/adjective. "一点儿" (yìdiǎnr — a little bit) precedes a noun to indicate a small quantity.',
        example: {
          hanzi: '我们都很高兴认识你！我会说一点儿汉语。',
          pinyin: 'Wǒmen dōu hěn gāoxìng rènshi nǐ! Wǒ huì shuō yìdiǎnr Hànyǔ.',
          meaning: 'We are all very glad to meet you! I can speak a little Chinese.',
        },
      },
    ],
    dialogues: [
      {
        title: 'Scenario 1: How Did You Travel to Beijing?',
        lines: [
          { speaker: 'A', hanzi: '很高兴认识你！你是怎么来北京的？', pinyin: 'Hěn gāoxìng rènshi nǐ! Nǐ shì zěnme lái Běijīng de?', meaning: 'Nice to meet you! How did you come to Beijing?' },
          { speaker: 'B', hanzi: '我是坐飞机来的。你呢？', pinyin: 'Wǒ shì zuò fēijī lái de. Nǐ ne?', meaning: 'I came by airplane. How about you?' },
          { speaker: 'A', hanzi: '我是坐出租车去火车站的。', pinyin: 'Wǒ shì zuò chūzūchē qù huǒchēzhàn de.', meaning: 'I took a taxi to the train station.' },
        ],
      },
      {
        title: 'Scenario 2: Shopping & Listening to Music',
        lines: [
          { speaker: 'A', hanzi: '你在商店买东西了吗？', pinyin: 'Nǐ zài shāngdiàn mǎi dōngxi le ma?', meaning: 'Did you buy anything at the store?' },
          { speaker: 'B', hanzi: '买了一点儿水果，人很少。', pinyin: 'Mǎi le yìdiǎnr shuǐguǒ, rén hěn shǎo.', meaning: 'I bought a little fruit; there were very few people.' },
          { speaker: 'A', hanzi: '我们都喜欢听汉语歌。', pinyin: 'Wǒmen dōu xǐhuan tīng Hànyǔ gē.', meaning: 'We all like listening to Chinese songs.' },
        ],
      },
    ],
    listeningItems: [
      {
        id: 'L15-1',
        audioHanzi: '你是怎么来北京的？— 我是坐飞机来的，然后坐出租车去酒店。',
        audioPinyin: 'Nǐ shì zěnme lái Běijīng de? — Wǒ shì zuò fēijī lái de, ránhòu zuò chūzūchē qù jiǔdiàn.',
        audioMeaning: 'How did you come to Beijing? — By airplane, then by taxi to the hotel.',
        question: 'How did Speaker B travel to Beijing?',
        options: ['By train', 'By airplane', 'By bicycle', 'On foot'],
        correctIndex: 1,
        explanation: '"我是坐飞机来的" (wǒ shì zuò fēijī lái de) means "I came by airplane."',
      },
      {
        id: 'L15-2',
        audioHanzi: '我们都认识张老师，大家都很高兴听他的课。',
        audioPinyin: 'Wǒmen dōu rènshi Zhāng lǎoshī, dàjiā dōu hěn gāoxìng tīng tā de kè.',
        audioMeaning: 'We all know Teacher Zhang, and everyone is very happy to attend his class.',
        question: 'How does everyone feel about Teacher Zhang’s class?',
        options: ['Very sleepy', 'Very cold', 'Very happy', 'Very crowded'],
        correctIndex: 2,
        explanation: '"都很高兴" (dōu hěn gāoxìng) means "all very happy."',
      },
    ],
  },
];

// Social copy and privacy-safe sharing helpers.
// Only test/result IDs (and quiz scores) ever enter a shared URL. Answers stay local.

const COPY = {
  ko: {
    compareTitle: '친구랑 비교하면 더 재밌음', friend: '친구', me: '나', same: '같은 결과 나왔어. 이 정도면 취향 동기화 완료.',
    different: '결과가 갈렸어. 그래서 더 궁금해지는 조합.', sendCompare: '비교 결과 다시 보내기',
    quizWin: '이번 판은 내가 앞섰어. 재대결 신청 가능.', quizLose: '이번 판은 친구가 앞섰어. 복수전 각.',
    quizTie: '동점이야. 승부는 다음 테스트에서.', moreDetail: '자세한 해설 펼치기',
    moodTitle: '지금 뭐가 궁금해?', moodMe: '나 들키고 싶어', moodLove: '연애 버릇 보기', moodFriend: '친구랑 비교하기', moodBrain: '머리 굴리기',
    manualShare: '사용설명서 링크 복사', manualSharedTitle: '친구의 나 사용설명서', manualSharedSub: '답변은 없고, 받은 결과만 모은 링크예요.',
    manualPin: '대표로 고정', manualPinned: '대표 결과', manualPinHint: '대표 결과는 최대 3개까지 고를 수 있어요.',
    spoilerNote: '자세한 설명은 결과를 받은 뒤에 열려요. 지금은 이름만 보고 골라 보세요.',
    tieBreak: '결판 질문', remaining: '{n}개 남음', nickname: '별명',
    shareQuiz: '나 {name} 나옴. 너는 몇 개 맞힐 수 있어?', shareLove: '나 {name} 나옴ㅋㅋ 너는 뭐 나와? 우리 조합 궁금함',
    sharePersonality: '나 {name}이래ㅋㅋ 너 해봤어? 너는 뭐 나와?', shareDefault: '나 {name} 나옴. 너도 해봐, 결과 갈리는지 보자',
    compareShare: '친구는 {friend}, 나는 {me} 나옴. 우리 조합 이거 맞음?',
  },
  en: {
    compareTitle: 'Better with a friend check', friend: 'Friend', me: 'Me', same: 'Same result. Taste sync: complete.',
    different: 'Different results. That is exactly why this combo is fun.', sendCompare: 'Send the comparison back',
    quizWin: 'I took this round. Rematch requests are open.', quizLose: 'My friend took this round. Revenge arc unlocked.',
    quizTie: 'A tie. Settle it with the next test.', moreDetail: 'Open the full breakdown',
    moodTitle: 'What are you curious about?', moodMe: 'Expose my hidden side', moodLove: 'Check my love habits', moodFriend: 'Compare with a friend', moodBrain: 'Use my brain',
    manualShare: 'Copy manual link', manualSharedTitle: "A friend's user manual", manualSharedSub: 'Results only. No answers are included.',
    manualPin: 'Pin as headline', manualPinned: 'Headline result', manualPinHint: 'Choose up to three headline results.',
    spoilerNote: 'Full descriptions unlock after your result. For now, judge by the names.',
    tieBreak: 'Tie-breaker', remaining: '{n} left', nickname: 'Nickname',
    shareQuiz: 'I got {name}. How many can you get right?', shareLove: 'I got {name} lol. What do you get? I need to see our combo',
    sharePersonality: 'Apparently I am {name} lol. Have you tried it? What do you get?', shareDefault: 'I got {name}. Try it and let’s see if we match',
    compareShare: 'My friend got {friend}, I got {me}. Is this our combo?',
  },
  ja: {
    compareTitle: '友だちと比べるともっと面白い', friend: '友だち', me: 'わたし', same: '同じ結果。好みの同期、完了。',
    different: '結果が分かれた。だから気になる組み合わせ。', sendCompare: '比較結果を送り返す',
    quizWin: '今回はわたしの勝ち。再戦受付中。', quizLose: '今回は友だちの勝ち。リベンジ確定。',
    quizTie: '同点。決着は次のテストで。', moreDetail: '詳しい解説を開く',
    moodTitle: '今、何が気になる？', moodMe: '隠れた自分を見たい', moodLove: '恋愛のクセを見る', moodFriend: '友だちと比べる', moodBrain: '頭を使う',
    manualShare: '取扱説明書のリンクをコピー', manualSharedTitle: '友だちの取扱説明書', manualSharedSub: '回答は入らず、結果だけを集めたリンクです。',
    manualPin: '代表に固定', manualPinned: '代表結果', manualPinHint: '代表結果は最大3つまで選べます。',
    spoilerNote: '詳しい説明は結果のあとに開きます。今は名前だけで想像してみて。',
    tieBreak: '決着の質問', remaining: 'あと{n}問', nickname: 'あだ名',
    shareQuiz: '{name}が出た。何問当てられる？', shareLove: '{name}が出た笑。あなたは何が出る？組み合わせが気になる',
    sharePersonality: '{name}らしい笑。もうやった？あなたは何が出る？', shareDefault: '{name}が出た。やってみて、同じか比べよう',
    compareShare: '友だちは{friend}、わたしは{me}。この組み合わせ、合ってる？',
  },
  'zh-hans': {
    compareTitle: '和朋友一比更有意思', friend: '朋友', me: '我', same: '结果一样，品味同步完成。',
    different: '结果不一样，所以这个组合才更好奇。', sendCompare: '把对比结果发回去',
    quizWin: '这一局我领先，欢迎再战。', quizLose: '这一局朋友领先，复仇局安排上。',
    quizTie: '平局，下一测见分晓。', moreDetail: '展开详细解析',
    moodTitle: '现在最想知道什么？', moodMe: '看看隐藏的我', moodLove: '看看恋爱习惯', moodFriend: '和朋友比一比', moodBrain: '动动脑子',
    manualShare: '复制说明书链接', manualSharedTitle: '朋友的自我说明书', manualSharedSub: '只有结果，不包含答案。',
    manualPin: '设为代表结果', manualPinned: '代表结果', manualPinHint: '最多选择三个代表结果。',
    spoilerNote: '详细说明会在结果后打开。先只看名字猜一猜。',
    tieBreak: '决胜问题', remaining: '还剩{n}题', nickname: '外号',
    shareQuiz: '我测出{name}，你能答对几题？', shareLove: '我测出{name}哈哈，你会测出什么？想看我们的组合',
    sharePersonality: '据说我是{name}哈哈，你测过吗？你是什么？', shareDefault: '我测出{name}，你也来测，看看一不一样',
    compareShare: '朋友是{friend}，我是{me}。这个组合对吗？',
  },
  'zh-hant': {
    compareTitle: '跟朋友一比更有趣', friend: '朋友', me: '我', same: '結果一樣，品味同步完成。',
    different: '結果不一樣，所以這個組合才更好奇。', sendCompare: '把比較結果傳回去',
    quizWin: '這局我領先，歡迎再戰。', quizLose: '這局朋友領先，復仇局安排上。',
    quizTie: '平手，下一測見真章。', moreDetail: '展開詳細解析',
    moodTitle: '現在最想知道什麼？', moodMe: '看看隱藏的我', moodLove: '看看戀愛習慣', moodFriend: '跟朋友比一比', moodBrain: '動動腦',
    manualShare: '複製說明書連結', manualSharedTitle: '朋友的自我說明書', manualSharedSub: '只有結果，不包含答案。',
    manualPin: '設為代表結果', manualPinned: '代表結果', manualPinHint: '最多選擇三個代表結果。',
    spoilerNote: '詳細說明會在結果後打開。先只看名字猜猜看。',
    tieBreak: '決勝問題', remaining: '還剩{n}題', nickname: '綽號',
    shareQuiz: '我測出{name}，你能答對幾題？', shareLove: '我測出{name}哈哈，你會測出什麼？想看我們的組合',
    sharePersonality: '據說我是{name}哈哈，你測過嗎？你是什麼？', shareDefault: '我測出{name}，你也來測，看看一不一樣',
    compareShare: '朋友是{friend}，我是{me}。這個組合對嗎？',
  },
};

// Playful, behaviour-based aliases for the eight love profiles. These are share
// hooks only; result IDs, names and scoring stay exactly as they were.
const LOVE_ALIASES = {
  ko: ['좋으면 바로 티 나는 형', '서운함 초안 작성형', '이름 붙이기 천천히형', '고백문 퇴고형', '약속부터 잡는 형', '캘린더로 사랑 증명형', '평범한 화요일 설렘형', '흘린 말 저장형'],
  en: ['feelings, but make it live', 'drafts the hard text first', 'slow label, fast chat', 'edits the confession 40 times', 'books the next date first', 'love, proven by calendar', 'ordinary-Tuesday romantic', 'remembers every throwaway line'],
  ja: ['好きがすぐバレるタイプ', 'モヤモヤ下書きタイプ', '名前はゆっくりタイプ', '告白文を推敲するタイプ', 'まず約束を決めるタイプ', 'カレンダーで愛を証明するタイプ', '平凡な火曜日にときめくタイプ', '何気ない一言を保存するタイプ'],
  'zh-hans': ['喜欢就藏不住型', '委屈先打草稿型', '关系命名慢慢来型', '告白反复修改型', '先约下一次型', '用日历证明爱型', '平凡周二也心动型', '随口一说全记住型'],
  'zh-hant': ['喜歡就藏不住型', '委屈先打草稿型', '關係命名慢慢來型', '告白反覆修改型', '先約下一次型', '用行事曆證明愛型', '平凡週二也心動型', '隨口一說全記住型'],
};

export function socialText(lang, key, vars = {}) {
  const text = (COPY[lang] || COPY.en)[key] || COPY.en[key] || key;
  return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}

export function resultAlias(lang, testId, resultId) {
  if (testId !== 'love') return '';
  const match = /^pair-(\d+)$/.exec(resultId || '');
  if (!match) return '';
  return (LOVE_ALIASES[lang] || LOVE_ALIASES.en)[Number(match[1]) - 1] || '';
}

export function sharePrompt(lang, test, resultName, compareName = '') {
  if (compareName) return socialText(lang, 'compareShare', { friend: compareName, me: resultName });
  const key = test.kind === 'quiz' ? 'shareQuiz'
    : test.cat === 'love' || test.id === 'charm' || test.id === 'impression' ? 'shareLove'
    : test.cat === 'shadow' || test.cat === 'identity' ? 'sharePersonality'
    : 'shareDefault';
  return socialText(lang, key, { name: resultName });
}

export function compareLine(lang, test, mine, friend) {
  if (test.kind === 'quiz' && Number.isInteger(mine?.s) && Number.isInteger(friend?.s)) {
    return socialText(lang, mine.s > friend.s ? 'quizWin' : mine.s < friend.s ? 'quizLose' : 'quizTie');
  }
  return socialText(lang, mine?.r === friend?.r ? 'same' : 'different');
}

const ID_RE = /^[a-z0-9-]{1,32}$/;

/** Encode only completed test/result IDs (plus quiz scores) for a manual link. */
export function encodeManual(results, order) {
  return order.filter(id => results?.[id]?.r && ID_RE.test(id) && ID_RE.test(results[id].r))
    .map(id => id + ':' + results[id].r + (Number.isInteger(results[id].s) ? '.' + results[id].s : ''))
    .join(',');
}

/** Parse a manual link without trusting it; callers validate IDs against outcomes. */
export function decodeManual(value) {
  if (typeof value !== 'string' || value.length > 700) return {};
  const out = {};
  for (const part of value.split(',').slice(0, 15)) {
    const match = /^([a-z0-9-]{1,32}):([a-z0-9-]{1,32})(?:\.(\d{1,2}))?$/.exec(part);
    if (!match || out[match[1]]) continue;
    out[match[1]] = { r: match[2], ...(match[3] == null ? {} : { s: Number(match[3]) }) };
  }
  return out;
}

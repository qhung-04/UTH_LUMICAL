export function normalizeText(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim();
}

const STOP_WORDS = new Set([
  "lich",
  "tang",
  "qua",
  "cho",
  "mau",
  "mot",
  "bo",
  "the",
  "va",
  "de",
  "ban",
  "nam",
  "mua",
]);

const STYLE_KEYWORDS: Record<string, string> = {
  WEDDING: "cuoi hoi nguoi yeu ban gai ban trai cap doi tinh yeu ky niem valentine",
  KIDS: "be em be tre con thieu nhi con nho sinh nhat",
  CHIBI: "be tre con de thuong sinh nhat",
  ANIME: "anime nhat ban otaku",
  PET: "thu cung cho meo pet",
  FOOD: "am thuc mon an bep nau an",
  CORPORATE: "cong ty doanh nghiep sep dong nghiep van phong doi tac khai truong",
  ZODIAC: "cung hoang dao con giap tu vi",
  TRAVEL: "du lich phuot bien nui",
  LANDSCAPE: "phong canh viet nam que huong thien nhien ha long",
  VINTAGE: "hoai co co dien retro ky niem xua",
  MINIMALIST: "toi gian hien dai sang trong",
  WATERCOLOR: "hoa la thien nhien nghe thuat",
  BOTANICAL: "hoa la cay co thien nhien",
  FILM: "phim nhua nghe thuat",
  NEWSPAPER: "bao cu hoai co",
  LUNAR: "tet am lich truyen thong ong ba",
  CALLIGRAPHY: "thu phap tet cha me ong ba thay co giao vien",
};

const INTENT_KEYWORDS: Record<string, string> = {
  me: "gia dinh cha me ong ba",
  ba: "gia dinh cha me ong ba",
  bo: "gia dinh cha me",
  cha: "gia dinh cha me",
  giadinh: "gia dinh cha me ong ba con",
  thayco: "thay co giao vien tri an nha giao",
  thay: "thay co giao vien",
  co: "thay co giao vien",
  giaovien: "thay co giao vien",
  banthan: "ban be tinh ban",
  sinhnhat: "sinh nhat ky niem",
};

export type SearchableTemplate = {
  name: string;
  description: string | null;
  style: string;
  season: string;
  productLine: string;
};

function searchableText(template: SearchableTemplate, styleLabel: string, seasonLabel: string) {
  const extra = STYLE_KEYWORDS[template.style] ?? "";
  return normalizeText(
    [template.name, template.description ?? "", styleLabel, seasonLabel, extra].join(" "),
  );
}

export function scoreTemplate(
  template: SearchableTemplate,
  query: string,
  styleLabel: string,
  seasonLabel: string,
) {
  const haystack = searchableText(template, styleLabel, seasonLabel);
  const normalizedQuery = normalizeText(query);
  const rawTokens = normalizedQuery.split(/\s+/).filter(Boolean);

  const expanded = new Set<string>();
  for (const token of rawTokens) {
    if (INTENT_KEYWORDS[token]) {
      for (const word of INTENT_KEYWORDS[token].split(" ")) expanded.add(word);
    }
  }

  const tokens = rawTokens.filter((token) => !STOP_WORDS.has(token) && token.length > 1);
  if (tokens.length === 0 && expanded.size === 0) return 1;

  let score = 0;
  let matchedCore = 0;
  for (const token of tokens) {
    if (haystack.includes(token)) {
      matchedCore += 1;
      score += 3;
    }
  }
  for (const word of expanded) {
    if (haystack.includes(word)) score += 2;
  }

  if (matchedCore === 0 && expanded.size === 0) return 0;
  if (matchedCore === 0 && score === 0) return 0;
  return score;
}

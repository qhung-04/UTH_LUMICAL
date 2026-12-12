export type ArMonth = {
  month: number;
  imageUrl: string | null;
  videoUrl: string | null;
  audioUrl: string | null;
  caption: string | null;
  wishText: string | null;
  spotifyUrl: string | null;
};

export type ArSpecialDate = {
  id: string;
  month: number;
  day: number;
  title: string;
  note: string | null;
  photoUrl: string | null;
  audioUrl: string | null;
  unlockAt: string | null;
  icon: string;
};

export type ArProject = {
  title: string;
  year: number;
  recipientName: string | null;
  coverMessage: string | null;
  shareToken: string;
  templateName: string;
  accentColor: string;
  paperColor: string;
  recapMusicUrl: string | null;
};

export type ArView = "tarot" | "month" | "recap";

export type TarotResult = {
  name: string;
  keyword: string;
  message: string;
  imageUrl: string;
  day?: string;
};

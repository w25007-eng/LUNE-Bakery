export type Category = "クロワッサン" | "菓子パン" | "食事パン" | "サンド";

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  comment: string;
  category: Category;
  tags: string[];
  image: { url: string; width: number; height: number };
};

const image = (name: string) => ({
  url: `/menu/${name}.png`,
  width: 1536,
  height: 1024,
});

export const menuItems: MenuItem[] = [
  {
    id: "croissant",
    name: "バタークロワッサン",
    price: 360,
    comment: "発酵バターの豊かな香り",
    category: "クロワッサン",
    tags: ["人気"],
    image: image("croissant"),
  },
  {
    id: "choco-croissant",
    name: "ショコラクロワッサン",
    price: 420,
    comment: "ビターショコラを包んだ一品",
    category: "クロワッサン",
    tags: ["おすすめ"],
    image: image("croissant"),
  },
  {
    id: "almond-croissant",
    name: "アーモンドクロワッサン",
    price: 450,
    comment: "香ばしいアーモンドクリーム",
    category: "クロワッサン",
    tags: ["限定"],
    image: image("croissant"),
  },
  {
    id: "melonpan",
    name: "メロンパン",
    price: 300,
    comment: "外はさくさく、中はふんわり",
    category: "菓子パン",
    tags: ["卵不使用"],
    image: image("melonpan"),
  },
  {
    id: "matcha-melon",
    name: "抹茶メロンパン",
    price: 340,
    comment: "宇治抹茶のやさしい苦み",
    category: "菓子パン",
    tags: ["季節"],
    image: image("melonpan"),
  },
  {
    id: "cream-pan",
    name: "自家製クリームパン",
    price: 330,
    comment: "バニラ香るなめらかカスタード",
    category: "菓子パン",
    tags: ["人気"],
    image: image("melonpan"),
  },
  {
    id: "baguette",
    name: "石窯バゲット",
    price: 420,
    comment: "小麦の味を楽しむ食事パン",
    category: "食事パン",
    tags: ["卵不使用"],
    image: image("baguette"),
  },
  {
    id: "walnut",
    name: "くるみカンパーニュ",
    price: 540,
    comment: "全粒粉とくるみの深い味わい",
    category: "食事パン",
    tags: ["卵不使用"],
    image: image("baguette"),
  },
  {
    id: "milk-bread",
    name: "北海道ミルク食パン",
    price: 480,
    comment: "しっとり甘い朝食用食パン",
    category: "食事パン",
    tags: ["予約人気"],
    image: image("baguette"),
  },
  {
    id: "strawberry-sand",
    name: "苺クリームサンド",
    price: 520,
    comment: "旬の苺と軽い生クリーム",
    category: "サンド",
    tags: ["冷蔵"],
    image: image("sandwich"),
  },
  {
    id: "egg-sand",
    name: "たまごサンド",
    price: 460,
    comment: "こだわり卵のふんわりサンド",
    category: "サンド",
    tags: ["ランチ"],
    image: image("sandwich"),
  },
  {
    id: "veggie-sand",
    name: "彩り野菜サンド",
    price: 490,
    comment: "新鮮野菜とハーブソース",
    category: "サンド",
    tags: ["卵不使用"],
    image: image("sandwich"),
  },
];

export const getMenuItem = (id: string) => menuItems.find((x) => x.id === id);

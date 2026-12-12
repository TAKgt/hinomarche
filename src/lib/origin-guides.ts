import { SELECTION_GUIDES } from "./selection-guides";

export type OriginGuide = {
  slug: string;
  shortTitle: string;
  description: string;
  categorySlug: string;
  title: string;
  intro: string;
  featureSlug?: string;
  checked: string;
  moreSources?: { href: string; label: string }[];
  related: { href: string; label: string }[];
  source: { href: string; label: string };
  sections: {
    heading: string;
    paragraphs: string[];
    table?: string[][];
  }[];
};

export const ORIGIN_GUIDES: OriginGuide[] = [
  ...SELECTION_GUIDES,
  {
    checked: "2026年12月7日",
    slug: "rice-cooker-country",
    shortTitle: "タイガーの炊飯器の生産国を調べる",
    description: "同じ3合炊きでも、JPF-G型とJBS-G型は生産国が異なります。タイガー魔法瓶の仕様表で、品番と生産国を照らし合わせる方法を紹介します。",
    categorySlug: "electronics",
    title: "タイガーの3合炊きは日本製？ 品番で生産国を確かめる方法",
    intro: "タイガー魔法瓶の3合炊きには、日本製と中国製があります。通販で「タイガー」「3合」まで絞ったら、候補の品番をメーカーの仕様表で探してみてください。",
    featureSlug: "rice-cookers",
    related: [{ href: "/feature/rice-cookers", label: "炊飯器の容量と加熱方式を比べる" }],
    source: {
      href: "https://www.tiger-corporation.com/ja/jpn/product/rice-cooker-comparison/",
      label: "タイガー魔法瓶「炊飯器仕様比較」",
    },
    sections: [
      {
        heading: "同じ3合炊きでも、JPF-G型は日本製、JBS-G型は中国製",
        paragraphs: [
          "この2機種から日本製を選ぶなら、候補はJPF-G型です。容量の欄に「0.54L」とだけ書かれていたら、どちらの機種かはまだ分かりません。",
        ],
        table: [
          ["品番", "最大炊飯容量", "生産国"],
          ["JPF-G型", "3合（0.54L）", "日本"],
          ["JBS-G型", "3合（0.54L）", "中国"],
        ],
      },
      {
        heading: "仕様表では品番のどこまで見る？",
        paragraphs: [
          "JBS-G型とJBH-G型は、先頭の「JB」と末尾の「G」が同じです。3文字目がSのJBS-G型は3合、HのJBH-G型には5.5合と1升があります。",
          "販売ページで品番を末尾まで控え、メーカーの比較表で該当する型を探します。その列を「最大炊飯容量」までたどり、欲しい容量と合っていたら、同じ列の「生産国」を読みます。型を特定できないときは、販売店に「この商品の品番と本体の生産国を教えてください」と尋ねてみてください。",
        ],
      },
    ],
  },
  {
    checked: "2026年12月7日",
    slug: "green-tea-origin",
    shortTitle: "緑茶の「国内仕上げ」と茶葉の産地",
    description: "緑茶の袋で原料原産地や原産国名を読む方法を、国産と外国産の茶葉を混ぜた例や輸入茶を国内で小分けする例で解説します。",
    categorySlug: "drinks",
    title: "緑茶の「国内仕上げ」は茶葉も国産という意味？",
    intro: "日本で仕上げた緑茶でも、茶葉が国産とは限りません。茶葉がどこで育ったかを知りたいときは、袋の「原料原産地」を探してみてください。",
    featureSlug: "japanese-green-tea",
    related: [{ href: "/feature/japanese-green-tea", label: "日本茶・緑茶を茶葉やティーバッグから探す" }],
    source: {
      href: "https://www.caa.go.jp/policies/policy/food_labeling/food_labeling_act/assets/food_labeling_cms201_260401_25.pdf#page=27",
      label: "消費者庁「食品表示基準Q&A」別添、27ページの問5－2・問5－3",
    },
    sections: [
      {
        heading: "茶葉の産地は「原料原産地」で確かめる",
        paragraphs: [
          "仕上げる前のお茶を「荒茶」と呼びます。緑茶の原料原産地が示すのは、その荒茶に使った茶葉の産地です。消費者庁の例では、日本で仕上げた緑茶でも、国内産の荒茶を使えば「国産」、A国産の荒茶を使えば「A国産」と表示します。",
          "国内のどの地域で育った茶葉かまで知りたいときは、都道府県名などを探してみてください。国内の産地は「国産」と表示するほか、都道府県名などで示すこともできます。",
        ],
      },
      {
        heading: "「A国産、国産」と並ぶとき、どちらが多い？",
        paragraphs: [
          "消費者庁が挙げているのは、A国産の荒茶を60％、国内産の荒茶を40％混ぜて日本で仕上げる例です。荒茶の重量が多い順に産地を書くので、この場合は「A国産、国産」となります。",
          "この例では「国産」と書いてあっても、国内産は半分以下です。60％と40％はあくまで例で、産地の順番だけから実際の配合割合までは分かりません。",
        ],
      },
      {
        heading: "日本での作業が小分け・再包装だけなら「原産国名」を見る",
        paragraphs: [
          "A国で荒茶を作り、緑茶に仕上げてから日本に輸入したとします。日本では小分けして袋に詰め直すだけなら、袋の「原産国名」にA国と表示します。この場合、原料原産地を表示する義務はありません。",
        ],
      },
    ],
  },
];

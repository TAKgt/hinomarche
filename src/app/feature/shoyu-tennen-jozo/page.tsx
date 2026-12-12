import { ArticleInfo } from "@/components/ArticleInfo";
import type { Metadata } from "next";
import Link from "next/link";
import { shoyuFeature } from "@/lib/shoyu-feature";

const { title, description, slug } = shoyuFeature;
const path = `/feature/${slug}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: "article" },
};

export default function ShoyuFeaturePage() {
  return (
    <article className="collection-page mx-auto max-w-4xl px-5 py-8">
      <nav aria-label="パンくず" className="mb-8 flex flex-wrap gap-2 text-xs text-sumi-soft">
        <Link href="/">ホーム</Link><span aria-hidden>/</span>
        <Link href="/feature">特集</Link><span aria-hidden>/</span>
        <span aria-current="page">{shoyuFeature.shortTitle}</span>
      </nav>
      <h1 className="collection-title">{title}</h1>
      <ArticleInfo article={{ title, description, slug, modified: "2026-12-12" }} />
      <p className="mt-4 leading-loose">
        「蔵付きの酵母で造った、本物の天然醸造醤油を選びたい」。そんなときは、瓶のラベルで「天然醸造」の表示を探し、蔵元の商品ページで「蔵付き酵母」の説明を読みます。天然醸造には醤油の製法に関する表示条件があり、蔵付き酵母という言葉からは、発酵に関わる酵母がどこにすんでいるかが分かります。
        <a className="text-hinomaru underline" href="https://www.jfftc.org/kiyaku/pdf/d05_H_shoyu.pdf">しょうゆの表示に関する公正競争規約・施行規則</a>・
        <a className="text-hinomaru underline" href="https://www.kadocho.co.jp/faq.html">角長「蔵付き酵母って何ですか？」</a>
      </p>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">「本醸造」の醤油に「天然醸造」と表示できる条件</h2>
        <p className="mt-4 leading-loose">
          瓶の裏面の「名称」欄に「こいくちしょうゆ（本醸造）」とあれば、括弧の中が製造方式です。本醸造では、麹菌などの微生物の働きで原料を発酵・熟成させます。
          <a className="text-hinomaru underline" href="https://laws.e-gov.go.jp/law/427M60000002010">食品表示基準・別表第十九「しょうゆ」</a>・
          <a className="text-hinomaru underline" href="https://www.soysauce.or.jp/faq/about-source_and_process">しょうゆ情報センター「原料と製造法」</a>
        </p>
        <p className="mt-4 leading-loose">
          醤油に<strong>「天然醸造」</strong>と表示するには、本醸造であることに加え、セルラーゼなどの酵素で醸造を早めていないこと、食品衛生法施行規則の別表第一に掲げる添加物を使っていないことが条件です。「本醸造」とだけ書かれた瓶なら、天然醸造については蔵元の商品ページで記載を探してみてください。
          <a className="text-hinomaru underline" href="https://www.caa.go.jp/policies/policy/food_labeling/food_labeling_act/assets/food_labeling_cms201_260401_05.pdf">消費者庁「食品表示基準」別表第二十二</a>・
          <a className="text-hinomaru underline" href="https://www.jfftc.org/kiyaku/pdf/d05_H_shoyu.pdf">しょうゆの表示に関する公正競争規約・施行規則</a>
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">「蔵付き酵母」は、仕込み蔵にすみついた酵母のこと</h2>
        <p className="mt-4 leading-loose">
          和歌山の醤油蔵・角長は、自分たちの蔵に長年すみついている酵母を「蔵付き酵母」と説明しています。木桶仕込みの醤油で酵母のことも知りたいときは、商品説明で「蔵付き酵母」や「蔵にすむ酵母」という言葉を探してみてください。
          <a className="text-hinomaru underline" href="https://www.kadocho.co.jp/faq.html">角長「よくあるご質問」</a>
        </p>
        <p className="mt-4 leading-loose">
          具体例が、ちば醤油の「下総醤油（しもうさしょうゆ）」です。蔵元はこの銘柄を天然醸造と紹介したうえで、使い続けてきた木桶に仕込むこと、蔵にすむ酵母が熟成に関わることを説明しています。下総醤油なら、この一本について仕込み容器と酵母の両方を確認できます。
          <a className="text-hinomaru underline" href="https://www.chibashoyu.com/shimousa/index.html">ちば醤油「下総醤油」</a>
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">蔵元の商品ページで、仕込み桶と熟成期間を確かめる</h2>
        <p className="mt-4 leading-loose">
          同じ木桶の話でも、年数が何を指すかで意味が変わります。下総醤油の紹介に出てくる「170年」は、木桶を使い続けてきた年月です。一方、ヤマロク醤油は「菊醤（きくびしお）」の製法欄で、天然醸造・木桶仕込みと明記し、大杉桶での熟成期間を約2年としています。こちらは醤油を熟成させる年月です。
          <a className="text-hinomaru underline" href="https://www.chibashoyu.com/shimousa/index.html">ちば醤油「下総醤油」</a>・
          <a className="text-hinomaru underline" href="https://yama-roku.net/product">ヤマロク醤油「菊醤」の製法</a>
        </p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm leading-relaxed">
            <thead className="bg-white/60">
              <tr className="border-b border-line">
                <th scope="col" className="p-3">知りたいこと</th>
                <th scope="col" className="p-3">確認する場所</th>
                <th scope="col" className="p-3">読み取ること</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line">
                <th scope="row" className="p-3">天然醸造か</th>
                <td className="p-3">瓶の名称欄と、その銘柄の商品説明</td>
                <td className="p-3">名称欄で製造方式を読み、「天然醸造」の記載を探す</td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="p-3">蔵付き酵母が関わるか</th>
                <td className="p-3">商品ページ、蔵元の製法紹介・よくある質問</td>
                <td className="p-3">どこにすむ酵母が、どの商品の発酵に関わるのかを読む</td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="p-3">木桶仕込みか、何年熟成か</th>
                <td className="p-3">その銘柄の製法欄</td>
                <td className="p-3">仕込み容器の材質と、醤油を熟成させた期間を別々に読む</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 leading-loose">
          手がかりが蔵の紹介だけなら、気になる一本の商品名を添えて「この醤油も蔵付き酵母で発酵させていますか」と尋ねられます。「本物ですか」と聞くよりも、自分が知りたい造り方に絞って確かめられます。
        </p>
      </section>
      <footer className="mt-10 flex flex-wrap gap-5 border-t border-line pt-5">
        <Link className="text-hinomaru underline" href="/feature/food-origin-labels">原材料欄の「国産」と「国内製造」を読み分ける</Link>
        <Link className="text-hinomaru underline" href="/category/food">
          食品・調味料の商品一覧へ
        </Link>
      </footer>
    </article>
  );
}

import { ArticleInfo } from "@/components/ArticleInfo";
import type { Metadata } from "next";
import Link from "next/link";
import { kitchenShopsFeature } from "@/lib/kitchen-shops-feature";

const { title, description, slug } = kitchenShopsFeature;
const path = `/feature/${slug}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: "article" },
};

export default function KitchenShopsFeaturePage() {
  return (
    <article className="collection-page mx-auto max-w-4xl px-5 py-8">
      <nav aria-label="パンくず" className="mb-8 flex flex-wrap gap-2 text-xs text-sumi-soft">
        <Link href="/">ホーム</Link><span aria-hidden>/</span>
        <Link href="/feature">特集</Link><span aria-hidden>/</span>
        <span aria-current="page">{kitchenShopsFeature.shortTitle}</span>
      </nav>
      <h1 className="collection-title">{title}</h1>
      <ArticleInfo article={{ title, description, slug, modified: "2026-12-12" }} />
      <p className="mt-4 leading-loose">
        燕三条駅で列車を待つ間にスプーンやフォークを選ぶなら、駅構内の「燕三条Wing」が便利です。鍋やざるまで手に取って比べたいときは、燕側出口から歩いて5分の「道の駅 燕三条地場産センター 物産館」へ。さらに足を延ばせるなら、調理用品のアウトレットと、包丁を握って選べるメーカー直営店もあります。
      </p>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">燕三条のキッチン用品を買える4店の所在地・営業時間・アクセス</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[48rem] border-collapse text-left text-sm leading-relaxed">
            <thead className="bg-white/60">
              <tr className="border-b border-line">
                <th scope="col" className="p-3 align-top">店舗</th>
                <th scope="col" className="p-3 align-top">主な取扱商品</th>
                <th scope="col" className="p-3 align-top">所在地（新潟県）</th>
                <th scope="col" className="p-3 align-top">営業時間・休業日</th>
                <th scope="col" className="p-3 align-top">アクセス</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line">
                <th scope="row" className="p-3 align-top"><a className="text-hinomaru underline" href="https://www.tsjiba.or.jp/wing/">燕三条Wing</a></th>
                <td className="p-3 align-top">金属洋食器、鎚起銅器など</td>
                <td className="p-3 align-top">三条市下須頃502-3</td>
                <td className="p-3 align-top">10:00～18:30／12月30日～1月1日休</td>
                <td className="p-3 align-top">JR燕三条駅2階、弥彦線改札前</td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="p-3 align-top"><a className="text-hinomaru underline" href="https://www.tsjiba.or.jp/michi/store/">道の駅 燕三条地場産センター 物産館</a></th>
                <td className="p-3 align-top">カトラリー、鍋、ざる、包丁など</td>
                <td className="p-3 align-top">三条市須頃1-17</td>
                <td className="p-3 align-top">9:30～17:30／毎月第1水曜・年末年始休</td>
                <td className="p-3 align-top">JR燕三条駅の燕側出口から徒歩5分。三条燕ICから車で約5分</td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="p-3 align-top"><a className="text-hinomaru underline" href="https://www.stockbusters.jp/store/">ストックバスターズ 燕店</a></th>
                <td className="p-3 align-top">フライパン、鍋、キッチン小物など</td>
                <td className="p-3 align-top">燕市物流センター2丁目16番地</td>
                <td className="p-3 align-top">10:00～18:00／不定休</td>
                <td className="p-3 align-top">三条燕ICから車で約15分。駐車場あり</td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="p-3 align-top"><a className="text-hinomaru underline" href="https://tojiro.net/openfactory/knife-gallery-tsubame/">藤次郎ナイフギャラリー燕本店</a></th>
                <td className="p-3 align-top">包丁、砥石、まな板など</td>
                <td className="p-3 align-top">燕市吉田東栄町9番5号</td>
                <td className="p-3 align-top">10:00～17:30／祝日・年末年始・お盆休</td>
                <td className="p-3 align-top">JR吉田駅から徒歩約10分。三条燕ICから車で約20分</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">駅で洋食器を探すなら燕三条Wing、鍋やざるも比べるなら徒歩5分の物産館</h2>
        <p className="mt-4 leading-loose">
          「燕三条Wing」は、燕三条駅観光物産センターの売店です。金属洋食器のほか、銅板を打って形を作る鎚起銅器も扱っています。物産館より閉店が1時間遅いので、夕方の列車に乗る前に駅でお土産を選ぶときにも立ち寄れます。<a className="text-hinomaru underline" href="https://www.tsjiba.or.jp/wing/">燕三条Wingの売り場・営業案内</a>
        </p>
        <p className="mt-4 leading-loose">
          物産館では、食卓で使うカトラリーから台所で使う鍋やざるまで、一度に見比べられます。たとえば、ざるを買い替えるなら、手持ちのボウルの直径を測っておくと、重ねて使いやすい大きさを店頭で選べます。駅からは燕側出口を出て約400メートル。道の駅ですが、電車で訪ねる人にも歩きやすい距離です。<a className="text-hinomaru underline" href="https://www.tsjiba.or.jp/kankou/store/index.html">物産館の取扱商品</a>・<a className="text-hinomaru underline" href="https://www.tsjiba.or.jp/summary/access/">駅からのアクセス</a>
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">フライパンを予算に合わせて探せるストックバスターズ燕店</h2>
        <p className="mt-4 leading-loose">
          ストックバスターズは、モデルの切り替えやパッケージの傷みなどで通常の売り場に並ばなくなった商品も扱うアウトレットです。目当ての型番を決めて行くより、「IHで使える直径26センチのフライパン」のように必要な条件を決めておくと、その日の店頭品から選びやすくなります。燕店は不定休なので、出発前に公式の店休日カレンダーを確認してください。<a className="text-hinomaru underline" href="https://www.stockbusters.jp/product/">商品紹介</a>・<a className="text-hinomaru underline" href="https://www.stockbusters.jp/sell/">取扱商品の背景</a>・<a className="text-hinomaru underline" href="https://www.stockbusters.jp/store/">燕店の営業案内</a>・<a className="text-hinomaru underline" href="https://niigata-kankou.or.jp/spot/detail_16003.html">新潟県観光協会のアクセス案内</a>
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">包丁を握って選びたい人には藤次郎ナイフギャラリー燕本店</h2>
        <p className="mt-4 leading-loose">
          燕本店は包丁メーカー藤次郎の直営店です。包丁は同じくらいの刃渡りでも、柄の太さや握ったときの重さの感じ方が違います。普段よく切る食材や今の包丁で困っていることをスタッフに伝え、候補を手に取って比べられます。包丁と一緒に、研ぎ直しに使う砥石や、調理に使うまな板も選べます。
        </p>
        <p className="mt-4 leading-loose">
          電車なら燕三条駅からJR弥彦線で吉田駅へ向かい、そこから徒歩約10分です。売店は17時30分まで、併設工場の見学は17時まで。買い物と見学を同じ日に予定している人は、先に公式の営業カレンダーを確認しておくと安心です。<a className="text-hinomaru underline" href="https://tojiro.net/openfactory/knife-gallery-tsubame/">藤次郎の店舗・工場案内と営業カレンダー</a>
        </p>
        <p className="mt-4 leading-loose">
          店舗情報は2026年11月28日確認。取扱商品は一例です。特定の商品を目当てに訪ねる場合は、来店前に店舗へ在庫をご確認ください。
        </p>
      </section>
      <footer className="mt-10 flex flex-wrap gap-5 border-t border-line pt-5">
        <Link className="text-hinomaru underline" href="/feature/knife-regions">燕三条・堺・関の包丁を比べる</Link>
        <Link className="text-hinomaru underline" href="/region/tsubame-sanjo">燕三条の産地ページへ</Link>
      </footer>
    </article>
  );
}

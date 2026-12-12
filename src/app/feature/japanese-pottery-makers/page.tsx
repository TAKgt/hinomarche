import { ArticleInfo } from "@/components/ArticleInfo";
import type { Metadata } from "next";
import Link from "next/link";
import { potteryFeature } from "@/lib/pottery-feature";

const { title, description, slug } = potteryFeature;
const path = `/feature/${slug}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: "article" },
};

const makers = [
  ["よしざわ窯", "栃木県益子町・益子焼", "ホワイト 鳥皿", "ケーキを一切れのせる、料理を取り分ける"],
  ["翁明窯元", "福岡県東峰村・小石原焼", "とびかんなの飯椀、リム皿", "ごはんをよそう、同じ模様の皿と合わせる"],
  ["山口陶器（かもしか道具店）", "三重県菰野町・萬古焼（ばんこやき）", "ごはんの鍋", "いつも食べる量に合わせて米を炊く"],
  ["長谷園（ながたにえん）", "三重県伊賀市・伊賀焼", "エッグベーカー 小", "一人分の卵料理を作り、器ごと食卓に出す"],
];

export default function PotteryMakersPage() {
  return (
    <article className="collection-page mx-auto max-w-4xl px-5 py-8">
      <nav aria-label="パンくず" className="mb-8 flex flex-wrap gap-2 text-xs text-sumi-soft">
        <Link href="/">ホーム</Link><span aria-hidden>/</span>
        <Link href="/feature">特集</Link><span aria-hidden>/</span>
        <span aria-current="page">{potteryFeature.shortTitle}</span>
      </nav>
      <h1 className="collection-title">{title}</h1>
      <ArticleInfo article={{ title, description, slug, modified: "2026-12-12" }} />
      <p className="mt-5 leading-loose">ケーキをのせる白い取り皿なら、栃木県・よしざわ窯の鳥皿。ごはんをよそう茶碗なら、福岡県・翁明窯元（おうめいかまもと）の、細かな刻み模様が入った飯椀が候補になります。三重県には、ごはんを炊く鍋を作る山口陶器と、卵料理をそのまま食卓に出せる小さな器を作る長谷園があります。</p>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">日本の陶器メーカー・窯元と、各地で作られる器</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[38rem] border-collapse text-left text-sm leading-relaxed">
            <thead className="bg-white/60">
              <tr>
                {["メーカー・窯元", "産地・焼き物", "代表的な器の例", "食卓での使い方"].map((label) => (
                  <th key={label} scope="col" className="border-b border-line p-3">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {makers.map(([maker, region, vessel, use]) => (
                <tr key={maker} className="border-b border-line">
                  <th scope="row" className="p-3">{maker}</th>
                  <td className="p-3">{region}</td>
                  <td className="p-3">{vessel}</td>
                  <td className="p-3">{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">取り皿と飯椀を選ぶなら、益子の鳥皿と小石原の飛び鉋</h2>
        <p className="mt-4 leading-loose">
          よしざわ窯の「ホワイト 鳥皿」は、くちばしと尾羽まで鳥の形をした、つやのない白い皿です。ケーキ皿として選ぶときは、料理をのせられる広さも確かめてください。くちばしから尾羽までは約18cmありますが、料理をのせる内側は約12cmです。縁が少し立ち上がっているので、ソースを添える取り皿にも使えます。手作りのため、サイズや模様の出方には一枚ずつ違いがあります。
          <a className="text-hinomaru underline" href="https://www.yoshizawa-gama.com/?pid=174817929">よしざわ窯「ホワイト 鳥皿」</a>
        </p>
        <p className="mt-4 leading-loose">
          翁明窯元の飯椀で目に留まるのは、表面に続く小さな刻み目です。「飛び鉋（とびかんな）」という小石原焼の技法で、ろくろで器を回しながら、曲げた鉄の刃を当てます。刃が跳ねるたびに器の表面が少しずつ削れ、それが模様になります。窯元では同じ技法で縁のある皿やそばちょこも作っています。飯椀を一客使ってみて、気に入った模様を別の器でも楽しみたい人に向く選択肢です。
          <a className="text-hinomaru underline" href="https://www.020oumei.info/tableware/index.html">翁明窯元「とびかんなの器たち」</a>
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">三重の二つの窯元で探す、炊飯土鍋と卵料理の器</h2>
        <p className="mt-4 leading-loose">
          菰野町の山口陶器が手がけるブランド「かもしか道具店」には、炊飯用の「ごはんの鍋」があります。ふたに蒸気穴がなく、ふたを受ける縁が高いのが特徴です。大きさは1合・2合・3合・5合用。白ごはんをいつも2合炊くなら2合用が目安です。具を入れて炊き込みごはんにすることが多い場合は、一つ大きいサイズをブランドが案内しています。
          <a className="text-hinomaru underline" href="https://kamoshika-douguten.jp/pages/about-us">かもしか道具店の紹介</a>
          ・<a className="text-hinomaru underline" href="https://kamoshika-douguten.jp/products/gohan-nabe-brn">ごはんの鍋</a>
          ・<a className="text-hinomaru underline" href="https://kamoshika-douguten.jp/blogs/column-how-to-use/260518-select-gohan">サイズの選び方</a>
        </p>
        <p className="mt-4 leading-loose">
          伊賀市の長谷園には、朝食の卵料理に使える「エッグベーカー 小」があります。容量は60mL。ガス火・オーブン・電子レンジに対応し、IHと食器洗い機には対応していません。朝食用に選ぶときは、加熱から配膳まで一つの器で済むことに加えて、自宅で使う熱源と手洗いの手間も考えておくと選びやすくなります。
          <a className="text-hinomaru underline" href="https://store.igamono.jp/?pid=85154921">長谷園「エッグベーカー 小」の仕様と使い方</a>
        </p>
      </section>
      <footer className="mt-10 flex flex-wrap gap-5 border-t border-line pt-5">
        <Link className="text-hinomaru underline" href="/feature/japanese-tableware-regions">波佐見焼・美濃焼・有田焼の違いを読む</Link>
        <Link className="text-hinomaru underline" href="/category/tableware">
          食器・酒器・カトラリーの商品一覧へ
        </Link>
      </footer>
    </article>
  );
}

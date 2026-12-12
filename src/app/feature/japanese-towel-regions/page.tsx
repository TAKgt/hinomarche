import { ArticleInfo } from "@/components/ArticleInfo";
import type { Metadata } from "next";
import Link from "next/link";
import { towelFeature } from "@/lib/towel-feature";

const { title, description, slug } = towelFeature;
const path = `/feature/${slug}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: "article" },
};

export default function TowelFeaturePage() {
  return (
    <article className="collection-page mx-auto max-w-4xl px-5 py-8">
      <nav aria-label="パンくず" className="mb-8 flex flex-wrap gap-2 text-xs text-sumi-soft">
        <Link href="/">ホーム</Link><span aria-hidden>/</span>
        <Link href="/feature">特集</Link><span aria-hidden>/</span>
        <span aria-current="page">{towelFeature.shortTitle}</span>
      </nav>
      <h1 className="collection-title">{title}</h1>
      <ArticleInfo article={{ title, description, slug, modified: "2026-12-12" }} />
      <p className="mt-4 leading-loose">
        日本のタオルの二大産地は、愛媛県の今治と大阪府の泉州です。贈り物に品質の目安がほしいときは、今治タオルのブランドマークが手がかりになります。洗面所で毎日取り替えるなら、泉州が得意とする「後晒し」のタオルに、薄手で重ねてしまいやすいものがあります。
        <a className="text-hinomaru underline" href="https://www.kansai.meti.go.jp/2tokkyo/02shiensaku/chiikidantaisyouhyou/brand_guidebook.pdf">近畿経済産業局「泉州タオル」</a>・
        <a className="text-hinomaru underline" href="https://www.izc.or.jp/sangyo1.html">今治地域地場産業振興センター</a>・
        <a className="text-hinomaru underline" href="https://senshu-towel.jp/">泉州タオル公式ストア</a>
      </p>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">今治・泉州・津・青梅のタオルを一覧で比べる</h2>
        <p className="mt-4 leading-loose">
          二大産地に加えて、三重県津市には浴用タオルを手がけるおぼろタオル、東京都青梅市には吸水性に独自の基準を設けたホットマンがあります。津と青梅の欄では、その土地のメーカーの具体的な製品を取り上げています。
          <a className="text-hinomaru underline" href="https://www.chusho.meti.go.jp/keiei/sapoin/monozukuri300sha/2018/juyou069_oborotowel.pdf">中小企業庁「おぼろタオル株式会社」</a>・
          <a className="text-hinomaru underline" href="https://hotman.co.jp/spcontents/hitotoki-cm.html">ホットマン「1秒タオル」</a>
        </p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[38rem] border-collapse text-left text-sm leading-relaxed">
            <thead className="bg-white/60">
              <tr className="border-b border-line">
                <th scope="col" className="p-3">産地</th>
                <th scope="col" className="p-3">タオルの特徴</th>
                <th scope="col" className="p-3">こんな用途なら</th>
                <th scope="col" className="p-3">選ぶときに見るところ</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line">
                <th scope="row" className="p-3">今治（愛媛県）</th>
                <td className="p-3">今治タオルブランドの認定品は、吸水性などの品質基準を満たす</td>
                <td className="p-3">品質の目安が分かる一枚を贈りたい</td>
                <td className="p-3">ブランドマークと、相手が普段使うサイズ</td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="p-3">泉州（大阪府）</th>
                <td className="p-3">織った後に糊を洗い落とす「後晒し」が特徴</td>
                <td className="p-3">家族の手拭きや洗顔用に、洗い替えをそろえたい</td>
                <td className="p-3">フェイスタオルの厚みと、たたんだときの大きさ</td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="p-3">津（三重県）</th>
                <td className="p-3">おぼろタオルには、片面ガーゼの薄手や背中を洗いやすい長めの浴用タオルがある</td>
                <td className="p-3">温泉や銭湯で体を洗いたい</td>
                <td className="p-3">濡らして絞りやすいか、両端を持って背中に届くか</td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="p-3">青梅（東京都）</th>
                <td className="p-3">ホットマンの「1秒タオル」は同社の吸水性試験を通った製品</td>
                <td className="p-3">洗顔や入浴のあと、水をすっと吸う一枚がほしい</td>
                <td className="p-3">「1秒タオル」の認定マークと、顔用・体用に合う寸法</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">贈り物や洗面所のタオルは、今治の認定マークと泉州の後晒しに注目</h2>
        <p className="mt-4 leading-loose">
          今治のタオルを贈るとき、品質を確かめる目印になるのが<strong>今治タオルブランドのマーク</strong>です。このマークを使えるのは、今治タオル工業組合の認定基準に合格した商品です。通販で手触りを試せないときも、商品写真や説明でマークを確認できます。相手が洗面所で使うならフェイスタオル、お風呂上がりに体を包みたいならバスタオル、と使う場面を決めるとサイズも絞れます。
          <a className="text-hinomaru underline" href="https://www.izc.or.jp/sangyo1.html">今治地域地場産業振興センター「今治タオル」</a>
        </p>
        <p className="mt-4 leading-loose">
          泉州タオルの特徴は、糸を織り上げてから生地を洗う「後晒し（あとざらし）」です。糸には織りやすくするための糊が付いています。これを織った後で洗い落とすため、綿が本来持つ吸水性を生かせる、と大阪タオル工業組合は説明しています。洗い替えを何枚も置くなら、今使っているフェイスタオルをたたんで棚に重ねてみてください。枚数を増やす余裕がなければ、同じくらいの縦横寸法で、もう少し薄いものが候補になります。
          <a className="text-hinomaru underline" href="https://os-towel.or.jp/tokutyou/">大阪タオル工業組合「泉州タオルの特徴」</a>・
          <a className="text-hinomaru underline" href="https://senshu-towel.jp/">泉州タオル公式ストア</a>
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">お風呂の中で使うなら、津の浴用タオルは長さと厚みで選べる</h2>
        <p className="mt-4 leading-loose">
          銭湯に持っていく一枚は、濡らして使う場面を思い浮かべると選びやすくなります。津のおぼろタオルが作る「湯道タオル」は32×83cm。片面がガーゼの薄手で、手で絞りやすく、乾きやすいのが特徴です。入浴のあと、水を切って小さくまとめて持ち帰りたい人に向いています。
          <a className="text-hinomaru underline" href="https://www.oboro-towel.co.jp/s16997/">おぼろタオル「おすすめ浴用タオルのご紹介」</a>
        </p>
        <p className="mt-4 leading-loose">
          同じメーカーの「銭湯タオル」は33×100cmの厚手タイプです。両端だけは握りやすいよう薄い平織りにしてあり、左右の手で端を持って背中を洗えます。どちらもメーカーの分類はフェイスタオルですが、長さには17cmの差があります。背中まで楽に届くものを探すなら、売り場で「フェイスタオル」という名前と一緒に長辺の寸法も見てください。
          <a className="text-hinomaru underline" href="https://www.oboro-towel.co.jp/s16997/">おぼろタオル「銭湯タオル」</a>
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-mincho text-2xl font-semibold">今治の「5秒」と青梅の「1秒」は、何を測った数字？</h2>
        <p className="mt-4 leading-loose">
          どちらも、小さなタオル片を水に浮かべ、沈み始めるまでの時間を見ています。
        </p>
        <table className="mt-4 w-full text-left text-sm leading-relaxed">
          <thead><tr className="border-y border-line bg-washi-deep">
            <th className="p-3" scope="col">認定の対象</th><th className="p-3" scope="col">認定する団体・企業</th><th className="p-3" scope="col">沈み始めるまで</th>
          </tr></thead>
          <tbody>
            <tr className="border-b border-line"><th className="p-3" scope="row">今治タオルブランド</th><td className="p-3">今治タオル工業組合</td><td className="p-3">5秒以内</td></tr>
            <tr className="border-b border-line"><th className="p-3" scope="row">1秒タオル</th><td className="p-3">ホットマン（青梅）</td><td className="p-3">1秒以内（1cm角の試験片）</td></tr>
          </tbody>
        </table>
        <p className="mt-4 leading-loose">
          <a className="text-hinomaru underline" href="https://www.imabaritowel.jp/lab">今治タオルLAB「5秒ルール」</a>・
          <a className="text-hinomaru underline" href="https://hotman.co.jp/spcontents/hitotoki-cm.html">ホットマン「1秒タオル」の定義</a>
        </p>
        <p className="mt-4 leading-loose">
          洗顔のあと、水滴をさっと吸うタオルがほしいときには、この秒数が手がかりになります。一枚で全身を拭きたいときは手持ちのバスタオルと幅や長さを比べ、洗濯後の乾きやすさを優先するときは厚みや生地についての商品説明を読みましょう。水を吸い始める速さと、自宅で干して乾くまでの時間は別々に考えると選びやすくなります。
        </p>
        <p className="mt-4 leading-loose">
          ヒノマルシェで産地ごとの商品を探すなら、
          <Link className="text-hinomaru underline" href="/region/imabari">今治タオルの商品一覧</Link>と
          <Link className="text-hinomaru underline" href="/region/senshu">泉州タオルの商品一覧</Link>から比較できます。
        </p>
      </section>
      <footer className="mt-10 flex flex-wrap gap-5 border-t border-line pt-5">
        <Link className="text-hinomaru underline" href="/feature/imabari-towel-gifts">贈り物にする今治タオルを比べる</Link>
        <Link className="text-hinomaru underline" href="/category/towel">
          タオル・寝具の商品一覧へ
        </Link>
      </footer>
    </article>
  );
}

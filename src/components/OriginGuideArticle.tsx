import Link from "next/link";
import { getFeatureProducts } from "@/lib/db";
import { getFeature } from "@/lib/features";
import type { OriginGuide } from "@/lib/origin-guides";
import { ArticleInfo } from "./ArticleInfo";
import { ProductCard } from "./ProductCard";

export async function OriginGuideArticle({ guide }: { guide: OriginGuide }) {
  const feature = guide.featureSlug && getFeature(guide.featureSlug);
  const products = feature
    ? await getFeatureProducts({ ...feature, limit: 3, freshAt: new Date() })
    : [];
  const sources = [guide.source, ...(guide.moreSources ?? [])];

  return (
    <article className="collection-page mx-auto max-w-4xl px-5 py-10">
      <nav aria-label="パンくず" className="mb-8 flex flex-wrap gap-2 text-xs text-sumi-soft">
        <Link href="/">ホーム</Link><span aria-hidden>/</span>
        <Link href="/feature">特集</Link><span aria-hidden>/</span>
        <span aria-current="page">{guide.shortTitle}</span>
      </nav>
      <h1 className="collection-title text-balance">{guide.title}</h1>
      <ArticleInfo article={guide} citations={sources.map(({ href }) => href)} />
      <p className="mt-5 max-w-3xl leading-loose">{guide.intro}</p>
      {guide.sections.map(({ heading, paragraphs, table }) => (
        <section key={heading} className="mt-10 max-w-3xl">
          <h2 className="text-balance font-mincho text-xl font-semibold leading-relaxed sm:text-2xl">{heading}</h2>
          {table && (
            <table className="mt-5 w-full border-collapse text-left text-sm sm:text-base">
              <caption className="sr-only">{heading}</caption>
              <thead className="border-y border-line bg-washi-deep">
                <tr>{table[0].map((label) => <th key={label} scope="col" className="p-2">{label}</th>)}</tr>
              </thead>
              <tbody>
                {table.slice(1).map(([model, ...values]) => (
                  <tr key={model} className="border-b border-line">
                    <th scope="row" className="p-2">{model}</th>
                    {values.map((value, index) => <td key={index} className="p-2">{value}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {paragraphs.map((text) => <p key={text} className="mt-4 leading-loose">{text}</p>)}
        </section>
      ))}
      <aside className="mt-8 border-t border-line pt-5 text-sm leading-relaxed text-sumi-soft">
        <p>参考資料（{guide.checked}確認）</p>
        <ul className="mt-2 space-y-2">
          {sources.map(({ label, href }) => <li key={href}><a className="underline underline-offset-4" href={href}>{label}</a></li>)}
        </ul>
      </aside>
      <section className="mt-10 border-t border-line pt-6">
        <nav className="flex flex-wrap gap-5 font-mincho text-lg font-semibold" aria-label="関連する産地と特集">
          {guide.related.map(({ href, label }) => (
            <Link key={href} href={href} className="text-hinomaru hover:underline">{label} →</Link>
          ))}
        </nav>
        {products.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} surface="feature" surfaceKey={guide.slug} />
            ))}
          </div>
        )}
      </section>
    </article>
  );
}

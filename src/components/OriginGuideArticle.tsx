import Link from "next/link";
import { getFeatureProducts } from "@/lib/db";
import { getFeature } from "@/lib/features";
import type { OriginGuide } from "@/lib/origin-guides";
import { siteOrigin } from "@/lib/site-url";
import { JsonLd } from "./JsonLd";
import { ProductCard } from "./ProductCard";

export async function OriginGuideArticle({ guide }: { guide: OriginGuide }) {
  const feature = getFeature(guide.featureSlug);
  const products = feature
    ? await getFeatureProducts({ ...feature, limit: 3, freshAt: new Date() })
    : [];
  const origin = siteOrigin();
  const url = `${origin}/feature/${guide.slug}`;
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      mainEntityOfPage: url,
      citation: guide.source.href,
      inLanguage: "ja",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: origin },
        { "@type": "ListItem", position: 2, name: "特集", item: `${origin}/feature` },
        { "@type": "ListItem", position: 3, name: guide.title, item: url },
      ],
    },
  ];

  return (
    <article className="collection-page mx-auto max-w-4xl px-5 py-10">
      <JsonLd data={data} />
      <nav aria-label="パンくず" className="mb-8 flex flex-wrap gap-2 text-xs text-sumi-soft">
        <Link href="/">ホーム</Link><span aria-hidden>/</span>
        <Link href="/feature">特集</Link><span aria-hidden>/</span>
        <span aria-current="page">{guide.shortTitle}</span>
      </nav>
      <h1 className="collection-title text-balance">{guide.title}</h1>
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
                    <th scope="row" className="whitespace-nowrap p-2">{model}</th>
                    {values.map((value) => <td key={value} className="p-2">{value}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {paragraphs.map((text) => <p key={text} className="mt-4 leading-loose">{text}</p>)}
        </section>
      ))}
      <p className="mt-6 text-sm leading-relaxed text-sumi-soft">
        <a className="underline" href={guide.source.href}>{guide.source.label}</a>
        <span className="inline-block">（2026年12月7日確認）</span>
      </p>
      <section className="mt-10 border-t border-line pt-6">
        <h2 className="text-balance font-mincho text-xl font-semibold">
          <Link href={`/feature/${guide.featureSlug}`} className="text-hinomaru hover:underline">
            {guide.linkLabel} →
          </Link>
        </h2>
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

import { siteOrigin } from "@/lib/site-url";
import { JsonLd } from "./JsonLd";

type Article = {
  slug: string;
  title: string;
  description: string;
  published?: string;
  modified?: string;
};

export function ArticleInfo({ article, citations }: { article: Article; citations?: string[] }) {
  const origin = siteOrigin();
  const url = origin + "/feature/" + article.slug;
  const author = { "@type": "Organization", name: "ヒノマルシェ", url: origin + "/about" };
  return (
    <>
      <JsonLd data={[
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.description,
          mainEntityOfPage: url,
          author,
          citation: citations,
          datePublished: article.published,
          dateModified: article.modified,
          inLanguage: "ja",
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "ホーム", item: origin },
            { "@type": "ListItem", position: 2, name: "特集", item: origin + "/feature" },
            { "@type": "ListItem", position: 3, name: article.title, item: url },
          ],
        },
      ]} />
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-sumi-soft">
        <span>ヒノマルシェ</span>
        {article.published && <span>公開日 <time dateTime={article.published}>{article.published}</time></span>}
        {article.modified && <span>更新日 <time dateTime={article.modified}>{article.modified}</time></span>}
      </p>
    </>
  );
}

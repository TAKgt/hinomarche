import { riceGuide } from "@/lib/selection-guides";
import { OriginGuideArticle } from "@/components/OriginGuideArticle";
import { ORIGIN_GUIDES } from "@/lib/origin-guides";
import { hasFreshPrice } from "@/lib/product-price";
import { RiceCookerComparison } from "@/components/RiceCookerComparison";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SelectionGuide } from "@/components/SelectionGuide";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { GiftProductHero } from "@/components/GiftProductHero";
import {
  ProductComparison,
  type ProductComparisonChoice,
} from "@/components/ProductComparison";
import { CommercialTopicNav } from "@/components/CommercialTopicNav";
import { getFeatureProducts } from "@/lib/db";
import { FEATURES, getFeature, getRelatedFeatures } from "@/lib/features";
import { COMMERCIAL_TOPICS } from "@/lib/commercial-topics";
import { siteOrigin } from "@/lib/site-url";
import { displayProductTitle, isHometownTax } from "@/lib/product-title";
import { selectCategoryDiverseProducts } from "@/lib/product-selection";
import type { Product } from "@/lib/types";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

type ProductHighlight = {
  label: string;
  product: Product;
};

const REVENUE_FOCUS_FEATURES = new Set([
  "japanese-gift-ideas",
  "japanese-kitchen-knives",
  "imabari-towel-gifts",
  "gifts-under-5000-yen",
]);

const PRODUCT_COMPARISON_FEATURES = new Set([
  ...REVENUE_FOCUS_FEATURES,
  "rice-cookers",
  "japanese-green-tea",
]);

function includesAny(title: string, terms: string[]): boolean {
  return terms.some((term) => title.includes(term));
}

function byReviewsThenScore(a: Product, b: Product): number {
  return (
    (b.reviewCount ?? 0) - (a.reviewCount ?? 0) ||
    (b.reviewAverage ?? 0) - (a.reviewAverage ?? 0) ||
    b.score - a.score
  );
}

function selectUniqueHighlights(
  strategies: { label: string; candidates: Product[] }[],
): ProductHighlight[] {
  const selected = new Set<string>();
  return strategies.flatMap(({ label, candidates }) => {
    const product = candidates.find((candidate) => !selected.has(candidate.id));
    if (!product) return [];
    selected.add(product.id);
    return [{ label, product }];
  });
}

function getProductHighlights(slug: string, products: Product[]): ProductHighlight[] {
  if (slug === "rice-cookers") {
    const cookingPotTerms = [
      "ご飯釜",
      "ごはん釜",
      "ご飯鍋",
      "ごはん鍋",
      "炊飯土鍋",
      "炊飯鍋",
    ];
    const electricTerms = ["IH炊飯器", "IHジャー", "炊飯ジャー"];
    const isCookingPot = (product: Product) =>
      includesAny(product.title, cookingPotTerms) &&
      !includesAny(product.title, electricTerms);

    return selectUniqueHighlights([
      {
        label: "電気炊飯器・炊飯ジャーから比較",
        candidates: products.filter((product) => !isCookingPot(product)),
      },
      {
        label: "3合の炊飯鍋から比較",
        candidates: products
          .filter(
            (product) => isCookingPot(product) && product.title.includes("3合"),
          ),
      },
      {
        label: "5合の炊飯鍋から比較",
        candidates: products
          .filter(
            (product) => isCookingPot(product) && product.title.includes("5合"),
          ),
      },
    ]);
  }

  if (slug === "japanese-gift-ideas") {
    return selectUniqueHighlights([
      {
        label: "販売先レビュー件数から選ぶ贈りもの",
        candidates: [...products].sort(byReviewsThenScore),
      },
    ]);
  }

  if (slug === "gifts-under-5000-yen") {
    const highlights = selectUniqueHighlights([
      {
        label: "1,500円以下から比較",
        candidates: products
          .filter((product) => hasFreshPrice(product) && product.price <= 1500)
          .sort(byReviewsThenScore),
      },
      {
        label: "1,501〜3,000円から比較",
        candidates: products
          .filter(
            (product) =>
              hasFreshPrice(product) && product.price > 1500 && product.price <= 3000,
          )
          .sort(byReviewsThenScore),
      },
      {
        label: "3,001〜5,000円から比較",
        candidates: products
          .filter(
            (product) =>
              hasFreshPrice(product) && product.price > 3000 && product.price <= 5000,
          )
          .sort(byReviewsThenScore),
      },
    ]);
    return highlights.map(({ label, product }) => {
      // 価格帯を比べる見出しに、先頭の値引き告知だけが残るのを防ぐ。
      const title = product.title.replace(
        /^\s*＼([^／]+)／\s*(?=\S)/u,
        (prefix, text: string) => /\d円\s*OFF/i.test(text.normalize("NFKC")) ? "" : prefix,
      );
      return { label, product: { ...product, title } };
    });
  }

  if (slug === "imabari-towel-gifts") {
    const formalGiftTerms = [
      "内祝い",
      "お返し",
      "ご挨拶",
      "引き出物",
      "結婚祝い",
      "出産祝い",
      "快気祝い",
      "香典返し",
    ];
    const hasFormalGiftUse = (product: Product) =>
      includesAny(product.title, formalGiftTerms);
    return selectUniqueHighlights([
      {
        label: "内祝い・お礼向け（1,000円以下）",
        candidates: products
          .filter(
            (product) =>
              hasFormalGiftUse(product) &&
              hasFreshPrice(product) &&
              product.price <= 1000,
          )
          .sort(byReviewsThenScore),
      },
      {
        label: "バス・フェイスタオルの組み合わせ",
        candidates: products
          .filter(
            (product) =>
              product.title.includes("バス") && product.title.includes("フェイス"),
          )
          .sort(byReviewsThenScore),
      },
      {
        label: "自宅用セットをレビュー件数から比較",
        candidates: products
          .filter(
            (product) =>
              !hasFormalGiftUse(product) &&
              product.title.includes("セット") &&
              hasFreshPrice(product) &&
              product.price <= 5000,
          )
          .sort(byReviewsThenScore),
      },
    ]);
  }

  if (slug === "japanese-green-tea") {
    const teaBagTerms = ["ティーバッグ", "ティーパック"];
    const powderTerms = ["粉末", "パウダー"];
    return selectUniqueHighlights([
      {
        label: "ティーバッグをレビュー件数から比較",
        candidates: products
          .filter((product) => includesAny(product.title, teaBagTerms))
          .sort(byReviewsThenScore),
      },
      {
        label: "粉末タイプをレビュー件数から比較",
        candidates: products
          .filter((product) => includesAny(product.title, powderTerms))
          .sort(byReviewsThenScore),
      },
      {
        label: "茶葉タイプをレビュー件数から比較",
        candidates: products
          .filter(
            (product) =>
              includesAny(product.title, ["茶葉", "煎茶"]) &&
              !includesAny(product.title, teaBagTerms) &&
              !includesAny(product.title, powderTerms),
          )
          .sort(byReviewsThenScore),
      },
    ]);
  }

  if (slug === "regional-japanese-rice") return [];

  if (slug === "iron-frying-pans") {
    const eggPanTerms = ["卵焼", "玉子焼", "たまご焼", "エッグパン"];
    return selectUniqueHighlights([
      {
        label: "焼き物向けをレビュー件数から比較",
        candidates: products
          .filter((product) => !includesAny(product.title, eggPanTerms))
          .sort(byReviewsThenScore),
      },
      {
        label: "手入れのしやすさに関する表示から比較",
        candidates: products
          .filter(
            (product) =>
              !includesAny(product.title, eggPanTerms) &&
              includesAny(product.title, [
                "油ならし不要",
                "お手入れ簡単",
                "錆びにくい",
                "焦げにくい",
              ]),
          )
          .sort(byReviewsThenScore),
      },
      {
        label: "卵焼き器から比較",
        candidates: products
          .filter((product) => includesAny(product.title, eggPanTerms))
          .sort(byReviewsThenScore),
      },
    ]);
  }

  if (slug !== "japanese-kitchen-knives") return [];

  const strategies = [
    {
      label: "販売先レビュー件数から比較",
      candidates: [...products].sort(
        (a, b) =>
          (b.reviewCount ?? 0) - (a.reviewCount ?? 0) ||
          (b.reviewAverage ?? 0) - (a.reviewAverage ?? 0),
      ),
    },
    {
      label: "5,000円以下から比較",
      candidates: products
        .filter((product) => hasFreshPrice(product) && product.price <= 5000)
        .sort(
          (a, b) =>
            (b.reviewCount ?? 0) - (a.reviewCount ?? 0) ||
            (b.reviewAverage ?? 0) - (a.reviewAverage ?? 0),
        ),
    },
    {
      label: "AI日本度から比較",
      candidates: [...products].sort(
        (a, b) => b.score - a.score || (b.reviewCount ?? 0) - (a.reviewCount ?? 0),
      ),
    },
  ];

  return selectUniqueHighlights(strategies);
}

function highlightDescription(slug: string): string {
  if (slug === "rice-cookers") {
    return "電気炊飯器、3合表記のある炊飯鍋、5合表記のある炊飯鍋から候補を確認できます。";
  }
  if (slug === "japanese-gift-ideas") {
    return "販売先レビュー、食べもの・飲みもの、タオル・日用品の異なる入口から候補を確認できます。";
  }
  if (slug === "gifts-under-5000-yen") {
    return "贈る相手や場面に合わせて、3つの価格帯から候補を確認できます。";
  }
  if (slug === "imabari-towel-gifts") {
    return "内祝い・お礼、セット内容、自宅用の異なる基準から候補を確認できます。";
  }
  if (slug === "japanese-green-tea") {
    return "ティーバッグ、粉末、茶葉の異なる形から候補を確認できます。";
  }
  if (slug === "iron-frying-pans") {
    return "焼き物向け、手入れに関する表示、卵焼き器の用途別に候補を確認できます。";
  }
  return "販売先レビュー件数、価格帯、AI日本度の異なる基準から候補を確認できます。";
}

function comparisonCopy(slug: string, label: string): Pick<ProductComparisonChoice, "audience" | "reason"> {
  if (slug === "rice-cookers") {
    if (label.includes("電気炊飯器")) {
      return {
        audience: "電気炊飯器を容量や加熱方式から比べたい方",
        reason: "商品名から電気炊飯器または炊飯ジャーと判断できる商品のうち、ページ内の既存順で最初の候補を選定しています。",
      };
    }
    if (label.includes("3合")) {
      return {
        audience: "3合表記のある炊飯鍋を比べたい方",
        reason: "商品名で炊飯鍋と3合の表記を確認できる商品のうち、ページ内の既存順で最初の候補を選定しています。",
      };
    }
    return {
      audience: "5合表記のある炊飯鍋を比べたい方",
      reason: "商品名で炊飯鍋と5合の表記を確認できる商品のうち、ページ内の既存順で最初の候補を選定しています。",
    };
  }

  if (slug === "japanese-green-tea") {
    if (label.includes("ティーバッグ")) {
      return {
        audience: "ティーバッグの個数や抽出方法を比べたい方",
        reason: "商品名にティーバッグまたはティーパックの表記がある候補から、販売先レビュー件数、評価、AI日本度の順で確認しています。",
      };
    }
    if (label.includes("粉末")) {
      return {
        audience: "粉末タイプの名称や内容量を比べたい方",
        reason: "商品名に粉末またはパウダーの表記がある候補から、販売先レビュー件数、評価、AI日本度の順で確認しています。",
      };
    }
    return {
      audience: "急須などで淹れる茶葉タイプを比べたい方",
      reason: "商品名に茶葉または煎茶の表記があり、ティーバッグ・粉末表記のない候補から、販売先レビュー件数、評価、AI日本度の順で確認しています。",
    };
  }

  if (slug === "japanese-gift-ideas") {
    if (label.includes("食べもの・飲みもの")) {
      return {
        audience: "食べたり飲んだりして楽しめる贈りものを探したい方",
        reason: "商品名から食品・飲料に関する表記を確認できる候補を、販売先レビュー件数とAI日本度の順で確認しています。",
      };
    }
    if (label.includes("タオル・日用品")) {
      return {
        audience: "暮らしの中で使いやすい贈りものを探したい方",
        reason: "商品名からタオル・日用品に関する表記を確認できる候補を、販売先レビュー件数とAI日本度の順で確認しています。",
      };
    }
    return {
      audience: "販売先レビューの蓄積を入口に贈りものを探したい方",
      reason: "ページ内候補を販売先レビュー件数、評価、AI日本度の順で確認して選定しています。",
    };
  }

  if (slug === "gifts-under-5000-yen") {
    if (label.includes("1,500円以下")) {
      return {
        audience: "気軽なお礼や手土産を低めの予算から探したい方",
        reason: "取得価格が1,500円以下の候補から、販売先レビュー件数とAI日本度を順に確認して選定しています。",
      };
    }
    if (label.includes("1,501〜3,000円")) {
      return {
        audience: "内祝いや季節のご挨拶を3,000円以内で探したい方",
        reason: "取得価格が1,501〜3,000円の候補から、販売先レビュー件数とAI日本度を順に確認して選定しています。",
      };
    }
    return {
      audience: "内容量や見栄えも含めて5,000円以内で比べたい方",
      reason: "取得価格が3,001〜5,000円の候補から、販売先レビュー件数とAI日本度を順に確認して選定しています。",
    };
  }

  if (slug === "imabari-towel-gifts") {
    if (label.includes("内祝い・お礼")) {
      return {
        audience: "ご挨拶や小さなお礼に使うタオルを探したい方",
        reason: "商品名で内祝い・お礼などの用途を確認でき、取得価格が1,000円以下の候補から選定しています。",
      };
    }
    if (label.includes("組み合わせ")) {
      return {
        audience: "バスタオルとフェイスタオルを組み合わせて贈りたい方",
        reason: "商品名でバスタオルとフェイスタオルの両方を確認できる候補から、販売先レビュー件数を優先しています。",
      };
    }
    return {
      audience: "包装より枚数や普段使いを重視してセットを選びたい方",
      reason: "通常購入できる5,000円以下のセット候補から、販売先レビュー件数とAI日本度を順に確認して選定しています。",
    };
  }

  if (label.includes("レビュー件数")) {
    return {
      audience: "販売先レビューの蓄積を比較の入口にしたい方",
      reason: "ページ内候補を販売先レビュー件数、評価、AI日本度の順で確認して選定しています。",
    };
  }
  if (label.includes("5,000円以下")) {
    return {
      audience: "初めての家庭用包丁を5,000円以内から探したい方",
      reason: "取得価格が5,000円以下の候補から、販売先レビュー件数と評価を順に確認して選定しています。",
    };
  }
  return {
    audience: "商品情報にある産地・企業の根拠を重視したい方",
    reason: "AI日本度と販売先レビュー件数を順に確認し、判定根拠を商品詳細で確認できる候補を選定しています。",
  };
}

function comparisonHeading(slug: string): string {
  if (slug === "rice-cookers") {
    return "電気炊飯器・3合鍋・5合鍋から候補を比べる";
  }
  if (slug === "japanese-green-tea") {
    return "ティーバッグ・粉末・茶葉から候補を比べる";
  }
  const headings: Record<string, string> = {
    "gifts-under-5000-yen": "5,000円以下のギフトを価格帯で比べる",
    "imabari-towel-gifts": "今治タオルを贈る用途とセット内容で比べる",
    "japanese-kitchen-knives": "包丁をレビュー件数・価格・AI日本度で比べる",
    "iron-frying-pans": "フライパンを用途と手入れの表示で比べる",
  };
  return headings[slug] ?? "用途に合う商品を比べる";
}

export function generateStaticParams() {
  return [...FEATURES, ...ORIGIN_GUIDES].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = ORIGIN_GUIDES.find((item) => item.slug === slug);
  const feature = guide ?? getFeature(slug);
  if (!feature) return {};
  return {
    title: feature.title,
    description: feature.description,
    alternates: { canonical: `/feature/${feature.slug}` },
    openGraph: {
      title: feature.title,
      description: feature.description,
      url: `/feature/${feature.slug}`,
      type: guide ? "article" : "website",
    },
  };
}

export default async function FeaturePage({ params }: Props) {
  const { slug } = await params;
  const article = ORIGIN_GUIDES.find((guide) => guide.slug === slug);
  if (article) return <OriginGuideArticle guide={article} />;
  const feature = getFeature(slug);
  if (!feature) notFound();
  const relatedGuide = ORIGIN_GUIDES.find((guide) => guide.featureSlug === slug);

  const rice = slug === "regional-japanese-rice";
  const productCandidates = await getFeatureProducts({
    categorySlugs: feature.categorySlugs,
    minScore: feature.minScore,
    maxPrice: feature.maxPrice,
    titleTermGroups: feature.titleTermGroups,
    excludeTitleTerms: feature.excludeTitleTerms,
    limit: rice ? 250 : feature.slug === "japanese-gift-ideas" ? 80 : 24,
  });
  const riceGroups = rice ? [
    { label: "通常購入のお米・無洗米", items: productCandidates.filter((p) => !isHometownTax(p.title)).slice(0, 12) },
    { label: "ふるさと納税の返礼品", items: productCandidates.filter((p) => isHometownTax(p.title)).slice(0, 12) },
  ] : [];
  const products = rice ? riceGroups.flatMap((group) => group.items) : feature.slug === "japanese-gift-ideas"
    ? selectCategoryDiverseProducts(productCandidates, { limit: 24, maxPerCategory: 4 })
    : productCandidates;
  const isGiftLanding = feature.slug === "japanese-gift-ideas";
  const relatedFeatures = getRelatedFeatures(feature);
  const highlights = getProductHighlights(feature.slug, products);
  const isRevenueFocus = REVENUE_FOCUS_FEATURES.has(feature.slug);
  const usesProductComparison = PRODUCT_COMPARISON_FEATURES.has(feature.slug);
  const relatedRegionLink = COMMERCIAL_TOPICS.find(
    (topic) =>
      topic.href === `/feature/${feature.slug}` &&
      topic.secondaryHref &&
      topic.secondaryLabel,
  );
  const comparisonChoices = highlights.map(({ label, product }) => ({
    label,
    product,
    ...comparisonCopy(feature.slug, label),
  }));
  const highlightedIds = new Set(highlights.map(({ product }) => product.id));
  const remainingProducts = products.filter((product) => !highlightedIds.has(product.id));
  const displayProducts = [
    ...highlights.map(({ product }) => product),
    ...remainingProducts,
  ];
  const origin = siteOrigin();
  const pageUrl = `${origin}/feature/${feature.slug}`;
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: origin },
        { "@type": "ListItem", position: 2, name: feature.title, item: pageUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: feature.title,
      numberOfItems: products.length,
      itemListElement: displayProducts.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${origin}/product/${product.id}`,
        name: displayProductTitle(product.title),
      })),
    },
  ];

  return (
    <div className="collection-page">
      <JsonLd data={structuredData} />
      <header className="border-b border-line">
        <div className="collection-header mx-auto max-w-6xl px-5">
          <nav className="mb-5 text-xs text-sumi-soft" aria-label="パンくず">
            <Link href="/" className="hover:text-hinomaru">ホーム</Link>
            <span className="mx-2">/</span>
            <Link href="/feature" className="hover:text-hinomaru">特集</Link>
          </nav>
          <p className="text-xs font-medium tracking-[0.3em] text-hinomaru">
            {feature.eyebrow}
          </p>
          <h1 className="collection-title">
            {feature.title}
          </h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-sumi-soft">
            {feature.description}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-sumi-soft">
            ※ AI日本度は商品情報をもとにした推定です。正確な生産国・原産地は販売ページでご確認ください。
          </p>

          <nav className="collection-jump-links" aria-label="ページ内の案内">
            <a href={isGiftLanding && highlights[0] ? "#gift-candidate" : "#products"}>商品を見る</a>
            {(rice || feature.selectionGuide) && <a href="#selection-guide">選び方を読む</a>}
            {relatedGuide && (
              <Link href={`/feature/${relatedGuide.slug}`}>{relatedGuide.shortTitle}</Link>
            )}
            <a href="#related-features">関連する特集</a>
          </nav>
        </div>
      </header>

      {slug === "rice-cookers" && <RiceCookerComparison />}
      {rice && (
        <section id="selection-guide" className="collection-anchor mx-auto max-w-3xl px-5 py-8 leading-loose">
          <h2 className="font-mincho text-2xl font-semibold">{riceGuide.heading}</h2>
          <p className="mt-4">{riceGuide.paragraphs[0]}</p>
          <table className="my-5 w-full text-left text-sm leading-relaxed">
            <thead className="bg-washi-deep"><tr>{riceGuide.table[0].map((label) => <th scope="col" key={label} className="p-3">{label}</th>)}</tr></thead>
            <tbody>{riceGuide.table.slice(1).map(([label, text]) => (
              <tr key={label} className="border-b border-line">
                <th scope="row" className="w-1/3 p-3">{label}</th><td className="p-3">{text}</td>
              </tr>
            ))}</tbody>
          </table>
          <p>{riceGuide.paragraphs[1]}</p>
          <a className="text-sm text-hinomaru underline" href={riceGuide.source.href}>{riceGuide.source.label}</a>
          <Link href="/feature/food-origin-labels" className="mt-2 block text-hinomaru hover:underline">食品の「国産」と「国内製造」を読み分ける →</Link>
        </section>
      )}

      {isGiftLanding && highlights[0] && (
        <div id="gift-candidate" className="collection-anchor">
          <GiftProductHero product={highlights[0].product} surfaceKey={slug} />
        </div>
      )}

      <section id="products" className="collection-products mx-auto max-w-6xl px-5">
        {rice ? riceGroups.map(({ label, items }, groupIndex) => (
          <section key={label} className="mb-10">
            <h2 className="border-b border-line pb-4 font-mincho text-2xl font-semibold">{label}</h2>
            {items.length ? (
              <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {items.map((product, index) => (
                  <ProductCard key={product.id} product={product}
                    index={index + (groupIndex ? riceGroups[0].items.length : 0)}
                    surface="feature" surfaceKey={slug} />
                ))}
              </div>
            ) : <p className="py-5 text-sumi-soft">現在、条件に合う商品はありません。</p>}
          </section>
        )) : null}
        {!isGiftLanding && highlights.length > 0 && (
          <div className="mb-14">
            <div className="border-b border-line pb-4">
              <h2 className="font-mincho text-2xl font-semibold">
                {comparisonHeading(feature.slug)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-sumi-soft">
                {highlightDescription(feature.slug)}
              </p>
            </div>
            {usesProductComparison ? (
              <ProductComparison choices={comparisonChoices} surface="feature" surfaceKey={slug} />
            ) : (
              <div className="mt-8 grid gap-5 sm:grid-cols-3">
                {highlights.map(({ label, product }, index) => (
                  <div key={product.id} className="flex flex-col">
                    <p className="mb-2 border-l-2 border-hinomaru pl-3 text-sm font-medium">
                      {label}
                    </p>
                    <ProductCard
                      product={product}
                      index={index}
                      surface="feature"
                      surfaceKey={slug}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {!rice && (
          <>
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <h2 className="font-mincho text-2xl font-semibold">
                {isGiftLanding
                  ? "ほかの贈りものを見る"
                  : highlights.length > 0
                    ? "条件に合う商品をさらに見る"
                    : `${feature.shortTitle}の商品一覧`}
              </h2>
              <p className="shrink-0 text-sm text-sumi-soft">{remainingProducts.length}件</p>
            </div>
            {remainingProducts.length > 0 ? (
              <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
                {remainingProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index + highlights.length}
                    surface="feature"
                    surfaceKey={slug}
                  />
                ))}
              </div>
            ) : (
              <p className="py-10 text-center text-sumi-soft">
                {products.length > 0 ? "条件に合う商品は上の比較欄に掲載しています。" : "条件に合う公開商品を準備中です。"}
              </p>
            )}
          </>
        )}
      </section>

      {feature.selectionGuide && (
        <SelectionGuide guide={feature.selectionGuide}>
          {relatedRegionLink?.secondaryHref && relatedRegionLink.secondaryLabel && (
            <Link href={relatedRegionLink.secondaryHref} className="guide-related-link">
              {relatedRegionLink.secondaryLabel} →
            </Link>
          )}
        </SelectionGuide>
      )}

      {isRevenueFocus && (
        <CommercialTopicNav
          topics={COMMERCIAL_TOPICS.filter((topic) => topic.href !== `/feature/${feature.slug}`)}
          compact
          heading="用途・予算が近い特集"
        />
      )}

      <nav id="related-features" className="collection-anchor border-y border-line" aria-label="他の特集">
        <div className="mx-auto grid max-w-6xl md:grid-cols-2 lg:grid-cols-4">
          {relatedFeatures.map((item) => (
            <Link
              key={item.slug}
              href={`/feature/${item.slug}`}
              className="border-b border-r border-line px-5 py-6 transition-colors hover:bg-white/50"
            >
              <span className="text-xs text-hinomaru">他の特集</span>
              <span className="mt-1 block font-mincho text-lg font-semibold">{item.shortTitle}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

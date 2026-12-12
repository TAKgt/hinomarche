import { navigationCategories, coreCategories } from "@/lib/category-navigation";
import { ALL_FEATURES, FEATURE_STORIES } from "@/lib/feature-stories";
import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getPopularReviewedProducts, getTopProducts } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import { CommercialTopicNav } from "@/components/CommercialTopicNav";
import { JsonLd } from "@/components/JsonLd";
import { FEATURES } from "@/lib/features";
import { REGIONS } from "@/lib/regions";
import { selectHomeProducts } from "@/lib/home-products";
import { COMMERCIAL_TOPICS } from "@/lib/commercial-topics";
import { siteOrigin } from "@/lib/site-url";

export const revalidate = 3600;

const HOME_FEATURE_SLUGS = [
  "japanese-gift-ideas",
  "gifts-under-5000-yen",
  "imabari-towel-gifts",
  "japanese-kitchen-knives",
  "japanese-green-tea",
  "regional-japanese-rice",
];

const HOME_FEATURES = HOME_FEATURE_SLUGS.flatMap((slug) => {
  const feature = FEATURES.find((item) => item.slug === slug);
  return feature ? [feature] : [];
});

const title = "ヒノマルシェ｜日本製・国産の商品を産地と判定根拠から探す";
const description =
  "日本製・国産の商品を探すときに、製造地や原材料の産地、メーカーを比較できます。炊飯器の品番や緑茶の表示の読み方も紹介します。";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    type: "website",
  },
};

export default async function Home() {
  const now = new Date();
  const [topCandidates, categories, popularCandidates] = await Promise.all([
    getTopProducts(160, now),
    getCategories(),
    getPopularReviewedProducts(80, now),
  ]);
  const { products, popularProducts } = selectHomeProducts(topCandidates, popularCandidates, now);
  const origin = siteOrigin();
  const websiteStructuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ヒノマルシェ",
    url: `${origin}/`,
  };

  return (
    <div>
      <JsonLd data={websiteStructuredData} />
      <section className="relative overflow-hidden border-b border-line">
        <picture className="absolute inset-0 block opacity-40">
          <source
            type="image/avif"
            srcSet="/images/home-gift-hero-640.avif 640w, /images/home-gift-hero-1280.avif 1280w, /images/home-gift-hero-1672.avif 1672w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/images/home-gift-hero-640.webp 640w, /images/home-gift-hero-1280.webp 1280w, /images/home-gift-hero-1672.webp 1672w"
            sizes="100vw"
          />
          <img
            src="/images/home-gift-hero-1280.webp"
            alt=""
            width={1672}
            height={941}
            fetchPriority="high"
            className="size-full object-cover object-[70%_center] md:object-center"
          />
        </picture>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/25"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-12 md:py-24">
          <h1 className="rise rise-1 font-mincho text-4xl font-semibold leading-tight tracking-wide md:text-6xl">
            日本製品
            <br />
            買って応援
          </h1>
          <p className="rise rise-3 mt-6 max-w-xl leading-relaxed text-sumi-soft">
            ヒノマルシェは、日本とのかかわりが深い商品を中心に集めたセレクトサイトです。
            商品ごとに生産国や産地の記載をもとにしたAI日本度（AI推定）と、
            <strong className="font-medium text-sumi">その根拠まで</strong>
            表示します。
          </p>
          <nav className="rise rise-4 mt-7 flex flex-wrap gap-3" aria-label="商品を探す">
            <Link
              href="/popular"
              className="bg-hinomaru px-5 py-3 text-sm font-medium text-white shadow-[0_4px_14px_rgba(188,0,45,0.2)] transition-colors hover:bg-hinomaru-deep"
            >
              販売先の高評価から探す
            </Link>
            <Link
              href="/feature"
              className="border border-sumi/30 bg-white/35 px-5 py-3 text-sm font-medium transition-colors hover:border-hinomaru hover:text-hinomaru"
            >
              目的から探す
            </Link>
            {categories.some((c) => c.slug === "food") && (
              <Link href="/category/food?purchase=donation#category-products" rel="nofollow" className="px-2 py-3 text-sm font-medium text-hinomaru hover:underline">
                ふるさと納税の返礼品
              </Link>
            )}
            {products.length === 0 && (
              <Link id="featured" href="/recommended" className="scroll-mt-32 px-2 py-3 text-sm font-medium text-hinomaru hover:underline">
                注目商品の一覧を見る →
              </Link>
            )}
          </nav>
        </div>
      </section>

      <section className="border-b border-line bg-white/40">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <h2 className="font-mincho text-2xl font-semibold md:text-3xl">産地・選び方ガイド</h2>
          <div className="mt-5 grid gap-x-8 md:grid-cols-2">
            {FEATURE_STORIES.map((story, index) => (
              <Link
                key={story.slug}
                href={`/feature/${story.slug}`}
                className={index === 0
                  ? "flex items-center justify-between gap-3 border-y border-line bg-washi-deep px-4 py-5 font-mincho text-lg md:col-span-2 md:text-xl hover:text-hinomaru"
                  : "flex items-center justify-between gap-3 border-b border-line py-4 leading-relaxed hover:text-hinomaru"}
              >
                <span>
                  <span className="font-medium">{index === 0 ? story.title : story.shortTitle}</span>
                  {index === 0 && <span className="mt-1 block text-sm text-sumi-soft">今治の「5秒」と青梅の「1秒」は何を測った数字？</span>}
                </span><span aria-hidden className="text-hinomaru">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {popularProducts.length > 0 && (
        <section id="popular" className="scroll-mt-28 border-b border-line bg-white/35">
          <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
            <p className="text-xs font-medium tracking-[0.35em] text-hinomaru">
              POPULAR PICKS
            </p>
            <div className="mt-2 sm:flex sm:items-end sm:justify-between sm:gap-4">
              <h2 className="font-mincho text-2xl font-semibold md:text-3xl">
                販売先で高評価の商品
              </h2>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-x-5 gap-y-2 sm:mt-0 sm:block sm:text-right">
                <p className="text-xs leading-relaxed text-sumi-soft">
                  販売先評価4.0以上<br />レビュー100件以上
                </p>
                <Link href="/popular" className="text-sm text-hinomaru hover:underline sm:mt-2 sm:block">
                  高評価商品をすべて見る →
                </Link>
              </div>
            </div>
            <div
              className="-mx-5 mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-4"
              role="list"
              aria-label="販売先で高評価の商品"
            >
              {popularProducts.map((product, index) => (
                <div key={product.id} className="w-[72vw] shrink-0 snap-start md:w-auto" role="listitem">
                  <ProductCard product={product} index={index} surface="home" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <CommercialTopicNav
        topics={COMMERCIAL_TOPICS}
        heading="目的・予算から探す"
        description="探しているものに近いテーマから、候補商品と選び方を確認できます。"
        showSecondary={false}
      />

      {products.length > 0 && (
        <section id="featured" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 md:py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.35em] text-hinomaru">RECOMMENDED</p>
              <h2 className="mt-2 font-mincho text-2xl font-semibold md:text-3xl">
                生産国・産地で選ぶ注目商品
              </h2>
            </div>
            <Link href="/recommended" className="text-sm text-sumi-soft transition-colors hover:text-hinomaru">
              すべて見る →
            </Link>
          </div>
          <div
            className="-mx-5 mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-4"
            role="list"
            aria-label="生産国・産地で選ぶ注目商品"
          >
            {products.map((product, index) => (
              <div key={product.id} className="w-[72vw] shrink-0 snap-start md:w-auto" role="listitem">
                <ProductCard
                  product={product}
                  index={popularProducts.length + index}
                  surface="home"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="categories" className="scroll-mt-24 border-y border-line bg-washi-deep/50">
        <div className="mx-auto max-w-6xl px-5 py-12 md:py-14">
          <p className="text-xs font-medium tracking-[0.35em] text-hinomaru">CATEGORIES</p>
          <h2 className="mt-2 font-mincho text-2xl font-semibold md:text-3xl">ジャンルから探す</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-1 md:grid-cols-3 lg:grid-cols-4">
            {navigationCategories(categories).map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/category/${category.slug}`}
                  className="group flex min-h-12 items-center justify-between gap-3 border-b border-line/80 py-2 text-sm sm:text-base"
                >
                  <span className={coreCategories.includes(category.slug) ? "font-semibold text-hinomaru-deep" : "transition-colors group-hover:text-hinomaru"}>{category.name}</span>
                  <span aria-hidden className="text-hinomaru">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-16">
          <p className="text-xs font-medium tracking-[0.35em] text-hinomaru">
            FEATURE STORIES
          </p>
          <div className="mt-2 flex items-end justify-between gap-4">
            <h2 className="font-mincho text-2xl font-semibold md:text-3xl">
              目的から探す
            </h2>
            <Link href="/feature" className="text-sm text-sumi-soft hover:text-hinomaru">
              全{ALL_FEATURES.length}特集を見る →
            </Link>
          </div>
          <div className="mt-7 grid border-t border-line md:grid-cols-3">
            {HOME_FEATURES.map((feature, index) => (
              <Link
                key={feature.slug}
                href={`/feature/${feature.slug}`}
                className={`group border-b border-line py-6 transition-colors hover:bg-white/50 md:px-6 ${
                  index % 3 < 2 ? "md:border-r" : ""
                }`}
              >
                <span className="text-xs text-hinomaru">{String(index + 1).padStart(2, "0")}</span>
                <span className="mt-2 block font-mincho text-xl font-semibold group-hover:text-hinomaru">
                  {feature.shortTitle}
                </span>
                <span className="mt-3 block text-sm leading-relaxed text-sumi-soft">
                  {feature.description}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-washi-deep/35">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-16">
          <p className="text-xs font-medium tracking-[0.35em] text-hinomaru">
            CRAFT &amp; ORIGIN
          </p>
          <div className="mt-2 flex items-end justify-between gap-4">
            <h2 className="font-mincho text-2xl font-semibold md:text-3xl">
              産地・工芸から探す
            </h2>
            <Link href="/region" className="text-sm text-sumi-soft hover:text-hinomaru">
              全{REGIONS.length}産地を見る →
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-2 border-l border-t border-line md:grid-cols-4 lg:grid-cols-7">
            {REGIONS.map((region) => (
              <Link
                key={region.slug}
                href={`/region/${region.slug}`}
                className="group border-b border-r border-line px-4 py-5 transition-colors hover:bg-white/60"
              >
                <span className="block text-xs text-sumi-soft">{region.eyebrow}</span>
                <span className="mt-1 block font-mincho text-lg font-semibold group-hover:text-hinomaru">
                  {region.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}

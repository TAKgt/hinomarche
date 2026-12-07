# ヒノマルシェ 引き継ぎ書(完全版)

最終更新: 2026-08-09 / 前任: Claude Code / 更新: Codex
このドキュメントは、プロジェクトの仕様・現状・制約・残作業のすべてを引き継ぐためのもの。
**コードを書く前に必ず「絶対に守るルール」と「ハマりどころ」を読むこと。**

---

## 1. プロジェクト概要

- **サイト名**: ヒノマルシェ(hinomarche)
- **ドメイン**: hinomarche.com(取得済み・未接続)
- **目的**: 日本とのかかわりが深い商品を中心に集めたアフィリエイトサイト。
  AI(Claude)が商品ごとの「**AI日本度**」(0〜100)を判定根拠つきで表示するのが独自価値
- **収益**: Amazonアソシエイト + 楽天アフィリエイト直
- **キャッチコピー**: 「日本製品、買って応援。」
- **運営側の意図(サイトには書かない)**: 「日本度は高いが高価」vs「日本度は低いが安い」の
  2軸でユーザーが選ぶサイト。低スコア商品もスコア明示で掲載する

## 2. フォルダの場所

| 内容 | パス |
|---|---|
| **コード本体(このリポジトリ)** | `/Users/tk/Claude/hinomarche/` |
| 設計書(経緯・意思決定ログ) | `/Users/tk/Claude/japan-ec-site/設計書.md` |
| 環境変数(キー入り・Git管理外) | `/Users/tk/Claude/hinomarche/.env.local` |
| 環境変数テンプレート | `/Users/tk/Claude/hinomarche/.env.example` |
| DBスキーマ・マイグレーション | `/Users/tk/Claude/hinomarche/supabase/` |
| セットアップ手順 | `/Users/tk/Claude/hinomarche/README.md` |

## 3. 技術スタック

- **Next.js 16.2.10**(App Router / Turbopack)+ TypeScript + Tailwind CSS v4
  - ⚠️ Next.jsはトレーニングデータより新しい可能性が高い。
    **`node_modules/next/dist/docs/` に同梱ドキュメントがあるので、App Router関連を書く前に必ず参照**
    (例: `params`/`searchParams` は Promise になっており `await` が必要)
- **Supabase**(Postgres): 商品・判定データ。service_roleキーでサーバー側からのみアクセス
- **Claude API**: AI判定。モデルは `claude-haiku-4-5`、構造化出力(JSONスキーマ保証)使用
- デプロイ先: Vercel。`vercel.json` に日次Cron設定済み

## 4. ソースコード全体図

```
src/
  app/
    layout.tsx              ヘッダー(DBからカテゴリ動的表示)+フッター(免責・Amazon必須文言)
    page.tsx                トップ: ヒーロー+高スコア商品12件+カテゴリ一覧
    category/[slug]/page.tsx 一覧: 並び順(日本度/新着/価格)+日本度帯フィルタ(high/mid/low)。
                              固有SEO文、canonical、構造化データ、絞り込みnoindex対応
    product/[id]/page.tsx   詳細: スコア・3要素チェック・根拠・購入ボタン2つ(後述)
    feature/page.tsx        購入目的別SEO特集の一覧
    feature/[slug]/page.tsx 購入目的別のSEO特集(現在15種、商品はDBから自動抽出)
    region/page.tsx         産地・工芸名別SEO特集の一覧
    region/[slug]/page.tsx  産地・工芸名別のSEO特集(現在7種、商品名表記から自動抽出)
    about/page.tsx          サイト趣旨+判定基準の説明
    disclaimer/page.tsx     免責事項(訴訟リスク対策の核。安易に変更しない)
    privacy/page.tsx        プライバシーポリシー(Amazonアソシエイト必須文言入り)
    contact/page.tsx        お問い合わせフォーム(メールアドレスは公開しない)
    api/contact/route.ts    フォーム送信先。service_roleで非公開テーブルに保存
    api/metrics/product-view/route.ts 個人を識別しない商品閲覧計測
    api/metrics/product-impression/route.ts 商品カードの匿名表示計測(最大20件のバッチ)
    admin/ranking/page.tsx  Basic認証必須の非公開ランキング画面(読み取り専用)
    admin/collections/page.tsx 特集・産地の28日成果とshadow候補を比較する非公開画面
    admin/surfaces/page.tsx 掲載面・表示位置ごとの匿名成果を比較する非公開画面
    admin/funnel/page.tsx   カード表示・詳細閲覧・販売サイト移動を比較する非公開画面
    admin/actions/page.tsx  100表示以上の商品だけを掲載強化・見直し・維持へ自動分類する非公開画面
    admin/layout.tsx        全管理画面をリクエスト時描画に固定し、認証後HTMLのキャッシュを禁止
    search/page.tsx         商品名・ブランド・メーカー検索(検索語は保存しない)
    popular/page.tsx        販売先評価4.0以上・100件以上・AI日本度50%以上の高評価商品一覧
    recommended/page.tsx    AI日本度50%以上と市場性を組み合わせたジャンル横断の注目商品一覧
    deals/page.tsx          直近48時間に取得したセール・送料無料・商品別ポイントアップ一覧
    go/[id]/route.ts        販売サイトへの安全なリダイレクト+匿名クリック集計
    not-found.tsx           404
    sitemap.ts / robots.ts / icon.svg / opengraph-image.tsx  SEO・メタ系(sitemapはリクエスト時生成)
    api/cron/ingest/route.ts Vercel商品収集Cron入口(Authorization: Bearer CRON_SECRET必須)
    api/cron/ranking/route.ts VercelランキングCron入口(同認証、収集と独立)
  components/
    ProductCard.tsx         商品カード(スコアバッジ+チェック+根拠2行+販売先への直接ボタン)
    ScoreRing.tsx           スコアバッジ: 全面塗りつぶし円。赤=90%以上/オレンジ=50-89/黄=~49。
                            黄のみ文字は墨色(コントラスト確保)。100%で日の丸になる意匠
    CheckMarks.tsx          3要素チェック表示(詳細用/カード用コンパクトの2種)
    ProductViewTracker.tsx  商品詳細の匿名閲覧イベント送信
    ProductImpression.tsx   50%以上を600ms表示した商品カードだけを匿名計測
  lib/
    types.ts                型定義(Product, Judgment, JudgmentChecks, Tier, tierOf)
    db.ts                   データ層。env未設定時はデモモード(src/data/demo-products.json)
                            SHOW_LOW_TIER=false で低スコア商品を非表示にできるトグルあり
    rakuten.ts              楽天API(2026年新仕様)+楽天アフィリエイト直リンク
    amazon.ts               Amazon Creators API(2026年新仕様、OAuth2)
    judge.ts                AI判定(スコア+根拠+3要素チェックをJSONスキーマ強制で取得)
    ingest.ts               収集パイプライン本体(cron/ローカル共用)
    ranking.ts              28日間の閲覧/クリックでshadow候補順位を日次計算
    product-metrics.ts      掲載面・文脈slug・表示位置の検証とURL生成
    product-index-quality.ts 商品詳細のindex可否と理由別監査を一元判定
    product-promotions.ts    販促情報の48時間鮮度・期間内判定・表示ラベル
    product-sitemap.ts      index品質通過商品のsitemapエントリ生成
    request-security.ts     同一サイト操作/一般的なボットの判定(計測ノイズ抑制)
    crosslinks.ts           相互送客リンク(楽天商品→Amazon検索 / Amazon商品→楽天検索)
    category-content.ts     23カテゴリ固有の検索説明文・画面導入文
    format.ts               価格・日付フォーマッタ
scripts/
  ingest.ts                 ローカル収集: npm run ingest
  judge-backlog.ts          商品再検索なしで判定待ちを追加消化
  rejudge.ts                チェック未付与の商品だけ再判定(判定スキーマ変更時に使う)
  rejudge-absolute-language.ts 承認制で断定語候補だけを再判定（既定は読み取り専用）
  migrate-rakuten-direct-links.ts  既存楽天リンクを直リンクへ移行（承認制・既定は読み取り専用）
supabase/
  schema.sql                初期スキーマ(新規プロジェクト用。マイグレーション適用済みの完全版)
  migrations/002_add_checks.sql       3要素チェック列追加(適用済み)
  migrations/003_more_categories.sql  カテゴリ追加(適用済み)
  migrations/004_security_hardening.sql RLS/ビュー強化(適用済み)
  migrations/005_market_ranking.sql   市場需要スコア(適用済み)
  migrations/006_contact_messages.sql お問い合わせ保存(適用済み)
  migrations/007_commercial_category_keywords.sql 商用キーワード/カテゴリ(適用済み)
  migrations/008_outbound_clicks.sql  販売サイト移動計測(適用済み)
  migrations/009_shadow_ranking.sql   閲覧計測/shadow順位(適用済み)
  migrations/010_expand_commercial_categories.sql カテゴリ18種へ拡張(適用済み)
  migrations/011_expand_digital_categories.sql デジタル系5カテゴリ追加(適用済み)
  migrations/012_product_surface_metrics.sql 掲載面別の匿名表示/移動計測(適用済み)
  migrations/013_surface_position_performance.sql 掲載位置別の非公開集計ビュー(適用済み)
  migrations/014_product_search_surface.sql 検索結果面の匿名計測(適用済み)
  migrations/015_popular_products_surface.sql 高評価一覧面の匿名計測(適用済み)
  migrations/016_recommended_products_surface.sql 注目商品一覧面の匿名計測(適用済み)
  migrations/017_product_detail_funnel.sql 商品カードから詳細閲覧までの匿名導線(適用済み)
  migrations/018_align_funnel_window.sql ファネル3段階の共通観測期間(適用済み)
  migrations/019_product_judgment_freshness.sql 商品内容とAI判定の鮮度保証(適用前)
  migrations/020_safe_product_page_urls.sql 再判定中URLの安全な200維持(適用前、019適用後)
  migrations/021_product_promotions.sql セール・送料・ポイント情報とdeals計測面(適用前、019・020後)
```

## 5. データモデル(Supabase)

- `categories`: slug / name / search_keywords(jsonb配列) / is_active
  - **カテゴリ追加・キーワード変更はSQLだけで完結**(コード変更不要。ヘッダーのナビも自動反映)
  - 011適用後は23カテゴリ。Amazon・楽天の主要売場をヒノマルシェ向けに再構成
- `products`: source('rakuten'|'amazon') + source_item_id でユニーク。affiliate_url, price,
  price_updated_at, is_published など。019適用後は取得日時`fetched_at`、判定材料の内容更新日時
  `content_updated_at`、現在の`judgment_input_hash`、`judgment_status`を分離して保持する。
  021適用後は楽天の`postage_included`、セール期間、商品別ポイント倍率・期間、
  `promotion_fetched_at`も保持する
- `/deals` は既存の公開済み楽天商品だけを対象に、販促情報を取得してから48時間以内かつ
  現在有効なセール・送料無料・商品別ポイントアップを各12件まで表示する。終了日時を過ぎた
  セール・ポイントアップは1時間以内の再生成で除外し、ショップ全体・楽天市場全体の
  ポイント企画は商品別ポイントとして扱わない
- `/popular` は販売先評価4.0以上・レビュー100件以上・AI日本度50%以上を条件に、
  レビュー件数順の候補から同一カテゴリ最大4件までを自動選定する。TOPの高評価棚は最大2件/カテゴリ
- `/recommended` はAI日本度50%以上を必須に、市場性を加味した注目順の候補から
  同一カテゴリ最大4件・全体48件までを自動選定する
- `/popular` と `/recommended` は価格帯で絞り込み可能。絞り込みURLはcanonicalを基本一覧へ向け、
  `noindex,follow` にして検索結果の重複登録を防ぐ。計測面には価格条件を保存しない
- `judgments`: 判定履歴(追記型。表示は現在の商品ハッシュと一致する最新判定を使う)。
  score, tier('high'|'mid'|'low'), evidence_type, evidence_text,
  origin_check/company_check/material_check('yes'|'unknown'|'no')。019適用後は判定時の
  `input_hash`と公開前整合性検査の状態・理由コードも保存する
- `product_evidence`: 022適用後に追加する商品別の編集根拠。AI判定とは分離し、公式HTTPS URL、
  必要最小限の原文、取得日、人手確認日、商品入力ハッシュを保存する。匿名権限からの直接参照は
  禁止し、公開RPCも現在の商品ハッシュ・公開状態・最新の整合性検査を再確認する。商品内容や
  判定状態が変わった根拠は自動的に非公開へ戻す。**022は2026-08-09に本番適用済み。適用直後は0件**
- `products_with_judgment`: 最新判定をJOINしたビュー。**サイト表示は必ずこのビューを読む**
- 商品詳細はGoogleのProduct snippet向け構造化データとBreadcrumbListを出力。AI日本度をレビュ評価として送信しない
- 商品詳細のindex品質ゲートは、最終確認30日以内、AI判定180日以内、販売元の商品参照、
  情報整合性、販売状態をtechnical基準として同じ関数で判定する。一次情報URL・原文抜粋・
  取得日・人手確認・独自比較情報はeditorial基準として別集計し、販売元リンクと混同しない。
  商品詳細の検索登録には両基準が必要。023のビューで、現在の商品情報に対応する公開済みの比較を参照する。
  条件未達ならURLを維持して`noindex,follow`とし、sitemapから除外する。購入導線はtechnical基準で判定する
- カテゴリ一覧は23カテゴリ固有のtitle/description/導入文を持ち、BreadcrumbListとItemListを出力。
  並び替え・日本度絞り込みURLはcanonicalをカテゴリ基本URLへ向け、`noindex, follow`で重複登録を避ける
- 表示用商品名は先頭の期限付き販促文を除き、48文字以内に整形。DBの原文と販売先リンクは変更しない
- `outbound_clicks`: 商品から販売サイトへの移動数。掲載面・文脈slug・表示位置も記録する。IP/Cookie/User-Agent/セッションIDは保存しない。anon/authenticatedに権限なし
- `product_page_views`: 商品閲覧数。カード経由の場合は商品ID・掲載面・文脈slug・表示位置・時刻、直接アクセスは商品IDと時刻のみ。anon/authenticatedに権限なし
- `product_impressions`: 商品カードが50%以上、600ms表示された回数。商品ID・掲載面・文脈slug・表示位置・時刻のみ。anon/authenticatedに権限なし
- 商品検索は48文字・5語までに正規化し、商品名・ブランド・メーカーを対象に注目順で表示する。検索語は計測DBへ保存しない
- カテゴリと商品検索は、価格帯および販売先レビュー(評価4.0以上／評価4.0以上かつ100件以上)で絞り込める。
  URL値は許可リストで検証し、絞り込みURLは`noindex, follow`にする
- TOPには注目商品と重複しない「販売先評価4.0以上・レビュー100件以上」の商品棚を表示し、
  AI日本度が中以上の商品を1カテゴリ最大2商品に制限する。カテゴリはレビュー件数順にも並び替えられるが、売上実績とは断定しない
- 閲覧・外部移動の集計は本番環境の同一オリジン操作だけを記録し、ローカル確認では書き込まない
- `ranking_snapshots`: `commercial-v2` の日次計算結果。掲載表示があれば一覧CTRを使い、クリック数は表示数以下に制限する。現在は `shadow` のみで表示順には未反映
- `surface_position_performance_28d`: 掲載面・表示位置別の28日集計。匿名権限からは読めず、位置補正前の観測専用
- `product_funnel_performance_28d`: 商品別のカード表示・掲載面経由の詳細閲覧・販売サイト移動の28日集計。匿名権限からは読めない。同一人物を結び付けないため、人数ベースの購入率とは扱わない
  3段階は詳細導線の初回計測以降の共通期間(最大28日)だけを比較し、開始7日未満は改善判定を出さない
- AI判定待ちの商品は、各カテゴリ内で `featured_score` / `demand_score` / `search_rank`
  を優先し、カテゴリを一巡ずつ処理する。売れ筋優先とジャンル偏り防止を両立するため。
- 収集対象カテゴリは日替わり、カテゴリ内の検索語はカテゴリ別の週次ローテーション。
  同じ日付剰余を使って特定の検索語だけが選ばれ続ける偏りを防ぐ。
- RLS有効。匿名キーは公開商品の読みのみ。書き込みはservice_roleキー経由のみ
- 全ページにCSP / COOP等を付与。問い合わせAPIは同一オリジン・JSON形式・16KB以下、
  商品閲覧計測は同一オリジン・JSON 1KB以下、商品表示計測は同一オリジン・JSON 10KB以下かつ20件以下に限定する。

現状データ(2026-07-16時点): **公開商品937件**。同日のshadowランキング937件を生成済み。
収集とランキングはVercel Hobbyの60秒上限に合わせて独立Cron化済み。
未判定バックログは日次Cronでカテゴリを一巡しつつ需要順に消化する。
ローカルの `judge:backlog` は `INGEST_CREATED_AFTER` を指定すると、その日時以降に
収集した候補だけを対象にできる。新しい売場テーマを優先公開するときに使う。
23カテゴリの検索向け固有説明・canonical・構造化データ対応は実装・ローカル検証済み。
カテゴリ充足度による自動優先を実装し、全23カテゴリを最低12件まで重点補充済み。
購入目的・商品別の特集は15件。`/feature` の一覧、TOP導線、sitemap、構造化データに反映済み。

### Search Console基準値と優先申請(2026-07-17)

- `sc-domain:hinomarche.com` は引き続き利用できないが、同じ保存済みアカウントから
  URLプレフィックス `https://www.hinomarche.com/` を閲覧できることを確認した。権限変更はしていない。
- 2026-07-16 23時時点の28日・3か月は同値（実データ期間は2026-07-11〜14）。
  5クリック、11表示、CTR 45.5%、平均掲載順位29.1。表示されたクエリは
  「ldk 包丁」1表示・0クリック・掲載順位58.0のみで、非ブランドSEO判断には母数不足。
- ページ別ではTOPが5クリック/8表示/CTR 62.5%/順位1.3。カテゴリ等は最大3表示で、
  beauty 3表示/順位8.0、zakka 2表示/6.0、food 2表示/7.5、kitchen 2表示/35.0。
  いずれも表示が少ないため、CTR改善や新規キーワード追加の根拠には使わない。
- 次回は28日表示が100以上、または個別ページ30表示以上を目安に再確認する。
  `sc-domain` が必要な場合だけ、所有者ログインまたは閲覧権限付与をユーザーへ依頼する。
- 2026-07-17にURLプレフィックスを再確認したが、3か月は5クリック・11表示のまま。
  最終更新は4.5時間前で、実行基準未達のためタイトル・説明・コンテンツは変更していない。
- 売上獲得ページの公開後に再確認した最新値は、7クリック・15表示・CTR 46.7%・平均掲載順位23.3
  （最終更新3時間前）。「ldk 包丁」は0クリック・1表示のままで、SEO文言を再調整する母数には未達。
- URL検査から重点5URLを上限10件以内で再クロール申請し、全5件で「優先クロール キューに追加」を確認。
  `/feature/japanese-kitchen-knives` と `/feature/gifts-under-5000-yen` は申請前から登録済み、
  `/region/tsubame-sanjo`、`/feature/imabari-towel-gifts`、`/region/imabari` は
  「検出 - インデックス未登録」だった。申請はクロールを促すもので、登録完了を保証しない。

### 匿名計測の判断待ち(2026-07-16)

- 共通計測期間は2026-07-16 22:32 JST開始で、監査時点は開始0日。商品100表示以上は0件。
- 2026-07-17の再集計で、共通期間内の商品カード表示20（16商品、最大2/商品）、
  商品詳細閲覧5（一覧経由4・直接1）、販売サイト移動は記録上1。ただしこの1件は
  もしも専用ID移行時の転送監査クリックと確認済みで、真正の販売サイト移動は0件。
- 初期のサイト全体判断基準は「商品カード表示200・商品詳細閲覧50・真正の販売サイト移動10」。
  個別商品の公開順変更は従来通り100表示未満で行わない。サイト全体基準と個別商品基準を混同しない。
- 最短の再確認日は2026-07-23。7日経過だけでなく、個別商品100表示以上を満たすまで
  商品順やshadowランキングを公開表示へ反映しない。

### 成果報酬の実績(2026-07-17)

- Amazonアソシエイトの`hinomarche-22`をレポート上で個別指定して確認した。
  直近30日（2026-06-16〜07-15）・直近90日（2026-04-17〜07-15）はともに
  19クリック、注文0、発送0、売上0円、紹介料0円。ヒノマルシェ経由の成約実績はまだない。
- 同じアカウント全体の90日は650クリック・注文15件・売上62,583円・紹介料1,680円だが、
  成果のある614クリック・15件は`yamatoll-22`であり、ヒノマルシェの実績に合算しない。
- アカウントは既に承認済みで認証キーもActive。PA-API画面にはアクセス維持条件として
  「過去30日間に条件を満たす売上10件」と表示されている。現在のAPI応答は403
  `AssociateNotEligible`のため、サイト側変更や認証情報の再発行はせず成約待ちとする。
- もしもの登録メディア一覧で、旧名称「通勤ラッシュが大嫌い」（site ID 174441）の登録URLは
  `https://yamatoll.com` と確認した。ヒノマルシェ用ではなく、登録済みメディアは他に「あめぐれ」だけで、
  ヒノマルシェ自体は未登録。名称・URL・メール設定等は変更していない。
- 旧メディアの直近30日（2026-06-18〜07-17）は1,735表示・192クリック・発生0件/0円・
  承認0件/0円。楽天は834表示・144クリック・発生/承認0件・報酬0円。
- 旧メディアの直近90日（2026-04-19〜07-17）は4,700表示・488クリック・発生1件/83円・
  承認0件/0円。楽天は2,264表示・285クリック・発生1件/83円・承認0件/0円。
  他の内訳はYahoo!ショッピング199クリック、ZuttoRideClub 4クリックで、いずれも成果0件。
  これらはyamatoll用の実績であり、ヒノマルシェ実績へ合算しない。
- ユーザーがヒノマルシェを新規メディア登録済み。登録名「ヒノマルシェ」、URL
  `https://www.hinomarche.com/`、カテゴリ「総合ショッピング」、site ID 681270で、楽天市場と提携中。
  専用楽天リンクの`a_id`は5700338。
- `npm run migrate:moshimo -- --target-a-id=<専用ID>` は読み取り専用プレビュー。2026-07-17に
  ユーザー承認を得て専用IDへ切替済み。夜間取り込みで8件増えた楽天商品2,928件（公開937件）を
  `.backups/moshimo/hinomarche-moshimo-links-1784238673080.json`へバックアップし、ローカル設定・
  VercelのProduction/Preview設定・DBリンクを更新した。全2,928件が専用ID、旧/他ID0件、形式不正0件、
  バックアップとの差分はa_id以外0件。商品状態ハッシュは移行前後一致、最新shadowは2026-07-17・937件を
  維持した。本番`/go`も302で`af.moshimo.com`の専用IDへ転送し、検証クリック1件の匿名計測を確認済み。
  当時の`--execute`は承認トークンと期待件数を必須とし、全URLをローカルの
  `.backups/moshimo/`へJSONバックアップしてからa_id部分だけを更新した。
- 2026-07-30にもしもアフィリエイトから外れたため、楽天アフィリエイト直へ切り替える方針になった。
  コードは楽天公式APIへ`affiliateId`を渡し、返された`affiliateUrl`を保存する方式へ変更。
  `npm run migrate:rakuten-direct`の読み取り専用プレビューで楽天商品3,330件（公開930件）、
  もしもリンク3,330件、形式不正0件を確認。ユーザー承認後、全URLを
  `.backups/rakuten-affiliate/hinomarche-rakuten-links-1785412753567.json`へ保存し、
  `affiliate_url`だけを更新した。移行後は直リンク3,330件、未移行0件、形式不正0件で、
  公開商品数930件を維持。バックアップは権限600で保存する。
- VercelのProduction/Previewへ`RAKUTEN_AFFILIATE_ID`をSensitive設定し、デプロイ
  `dpl_5ZyMohX1DstbsM3eidGFN6ZzNVdt`がREADY、`https://www.hinomarche.com`へalias済み。
  公開TOP・免責・プライバシーは200で「もしもアフィリエイト」表記0、代表楽天CTAは302で
  `hb.afl.rakuten.co.jp`の該当IDへ転送。sitemapは200、未認証Cron・管理画面は401。
  検証後、Vercelの旧`MOSHIMO_A_ID`をProduction/Previewから削除した。
- 2026-08-09にユーザーが楽天アフィリエイトのサイト情報画面で、ヒノマルシェ
  (`https://www.hinomarche.com/`)の登録を確認した。同日の読み取り監査では楽天商品3,460件の
  `affiliate_url`がすべて`hb.afl.rakuten.co.jp`で、もしもリンク0件・形式不正0件。
  楽天API返却の`rafcid`形式も移行済みと判定し、再移行候補へ数えないよう移行スクリプトを修正した。
- lint、`tsc --noEmit`、判定6件・鮮度11件・index品質15件・販促7件の計39テスト、
  Next.js本番buildは成功。Homebrew Nodeは`libsimdjson.30.dylib`欠落のため、
  依存関係を変更せずCodex同梱Nodeを使用した。

### AI日本度の標本監査(2026-07-16)

- 23カテゴリから注目商品を1件ずつ、計23件を既存データだけで監査。再判定は行っていない。
- `material=yes` が17/23件。製品の日本製表記だけで素材産地まで○とする例、
  「確実」「完全」などの断定、商品情報にない製造地推測を含む根拠文が見つかった。
- 新商品向けプロンプトへ、素材産地がなければ`material=unknown`、商品の日本製表記と素材産地を
  混同しない、入力にない企業史・認定・性能・製造地を補わない、断定語を避ける、確認できる事実を
  2〜3点に絞る規則と具体例を追加した。
- 保存前の安全弁として、入力に素材そのものの日本由来が見つからない`material=yes`を`unknown`へ戻し、
  「確実」「完全」「証明」を含む根拠文を保存しない。課金なしの回帰テスト6件を追加し全件通過。
- 通常の新商品判定から適用する。既存937商品は再判定していない。有料再判定は引き続き事前承認が必要。
- 既存937商品を課金なしで全件機械監査し、有料再判定候補を535件へ絞った（最大概算268円）。
  実行案は、(1)禁止断定語を含む152件（約76円）、(2)製品の製造地と素材産地を混同した疑いが
  あり(1)と重複しない339件（約170円）、(3)入力にない認定・受賞・企業史・性能等の疑いがあり
  (1)(2)と重複しない44件（約22円）の3段階。優先度はfeatured/demand/review数で付ける。
  これは候補抽出であり、再判定・DB書き込みは未実施。段階ごとに事前承認を得てから実行する。
- 2026-07-17に本番DBを読み取り専用で再集計し、公開937商品・断定語候補152件・上限概算76円を
  再確認。ユーザー承認後、商品順を変えないよう既存score/tier/featured scoreを保持して、根拠文と
  3要素チェックだけを履歴追記する専用スクリプトを作成した。
- 有料再判定は58/152件成功した時点でAnthropic APIのクレジット残高不足となり一度停止したが、
  2026-07-17にユーザーがクレジットを追加し、承認済みの残り94件（概算上限47円）を再開した。
  93件は初回成功し、1件は再判定結果にも断定語があったため安全弁が保存を拒否。追加承認の上限1円で
  その1件だけ再試行し成功した。最終的に修復履歴152件・対象商品152件、現行の禁止断定語0件、
  repair履歴内の禁止断定語0件、保存score/tier不一致0件、featured score変更0件。
  shadowランキングは2026-07-17・937件を維持した。今回の監査ログは`.backups/rejudge/`へ保存済み。

### 表示速度とモバイル確認(2026-07-16)

- PageSpeed Insights（Lighthouse 13.4.0、Moto G Power、低速4G）の公開前基準は、
  Performance 58 / Accessibility 96 / Best Practices 100 / SEO 100。
  FCP 7.8秒、LCP 8.0秒、TBT 60ms、CLS 0、Speed Index 7.8秒。
- LCP要素は「日本度が高い注目商品」の見出し。主因は日本語Webフォント2種が生成する
  CSS約557KB（転送約80KB）と商品カード画像で、レンダリングブロック7,560ms、画像削減余地435KB。
- `next/font/google`を外し、明朝・ゴシックとも日本語OSのシステムフォントを優先した。
  本番ビルドのCSSは3ファイル・約596KBから1ファイル・約38KBへ減少。
  楽天カード画像は元URLを保持したまま一覧表示だけ320x320へ縮小（代表例56,823B→38,651B）。
  オレンジのスコアバッジは白文字とのコントラスト不足を解消するため#b85700へ変更した。
- 390x844でTOPと商品詳細を確認し、横はみ出しなし（scrollWidth=390）。TOPの1〜3位カードCTA、
  商品詳細の主販売先(position=1)・Amazon検索(position=3)はいずれも幅内で表示された。
- 本番反映後の同条件再計測はPerformance 99 / Accessibility 100 / Best Practices 100 / SEO 100。
  FCP 1.0秒、LCP 1.8秒、TBT 0ms、CLS 0、Speed Index 2.3秒。レンダリングブロックの削減余地は
  7,560msから60msへ減った。画像には279KBの追加削減余地が残るが、外部モール画像の品質を
  これ以上落とす変更はスコア99の現時点では行わない。
- 公開環境でTOP・サイトマップ・代表商品詳細は200、未認証の管理画面・2つのCronは401。
  サイトマップは991 URL、商品詳細の主ボタンposition=1、固定ボタンposition=2、
  Amazon検索position=3をHTML上で再確認した。

### 運用点検(2026-07-16)

- 商品収集の最新更新は2026-07-16 03:53 JST。公開937商品、shadowランキング937件・同日生成。
- `/api/cron/ingest` と `/api/cron/ranking` は未認証アクセスを401で拒否。管理画面もBasic認証、
  `noindex, nofollow, noarchive`、no-storeを確認。
- Amazon Creators APIを23:08 JSTに読み取り確認し、403 `AssociateNotEligible` のまま。
  共通計測開始後のcross/amazon/product/position=3クリックは0件。日次Cronでの再確認を続ける。
- 2026-07-17はPA-API画面の「過去30日10件」条件とキーActiveを再確認したが、前日の
  `hinomarche-22`注文0件から条件未達のため、Creators APIの再試行や商品再収集は行っていない。
- 2026-07-13受信の未読1件は、topicが`correction`だが内容はグラフィックデザイン・
  ブランディングの営業提案。分類は「その他（営業提案）」、訂正・削除対応は不要と判断。
  返信、既読化、削除は行っていない。
- 外部集客の投稿候補、チャネル、頻度、確認指標を`MARKETING_ASSETS.md`へ記録。
  Search Consoleと匿名計測の母数が不足しているため、投稿・広告・新規SEOページは実行していない。
- 次コンテンツ候補の内部シグナルは、防災（12件・レビュー57,250・需要平均82）、
  菓子（12件・7,250・83）、ペット（12件・10,685・84）。検索表示またはサイト内反応が増えるまで
  固有ガイド追加は保留。波佐見焼（24件・140・47）は引き続き次点。

### 売上獲得への重点化(2026-07-17)

- 基盤拡張から「最初の真正クリックと成約を取る」段階へ移行。当面の重点テーマは
  (1)包丁・燕三条、(2)今治タオル・ギフト、(3)5,000円以下のギフトの3つ。
  商品数やカテゴリは増やさず、現在の公開商品から比較と販売先への移動を改善する。
- `/feature/japanese-kitchen-knives`、`/feature/imabari-towel-gifts`、
  `/feature/gifts-under-5000-yen`、`/region/tsubame-sanjo`、`/region/imabari`に、3候補の比較表示を追加。
  各候補は「誰向け/用途・取得価格と日時・販売先レビュー・AI日本度（推定）・
  確認根拠・選定理由」を一画面で確認でき、詳細または楽天へ移動できる。
- 比較候補は従来の各ページの選定ロジックと表示順をそのまま使っており、個別商品100表示前の
  順変更はしていない。TOPの商品順も変更せず、重点3テーマの導線だけをヒーロー直後に追加した。
- TOP・関連カテゴリ・重点特集・重点産地・商品詳細を相互に接続。商品詳細では長い説明文より前に
  「この商品をほかの候補と比較」を出す。既存の必須免責、Amazon文言、AI推定表記は維持。
- ローカルの実データ表示で、5つの重点ページそれぞれに比較候補3件・販売先CTA3件を確認。
  390px幅のフレーム内でTOPと5重点ページの`clientWidth=scrollWidth=388`、横はみ出し0。
  lint・`tsc --noEmit`・Next.js本番buildは成功。
- 実装コミット`839126f`とVercel再実行コミット`81b9ecf`を`main`へpush。Git連携で新しい
  デプロイが始まらなかったため、ユーザー承認の一時CLI認証で既存プロジェクト
  `takgts-projects/hinomarche`へProductionデプロイした。deployment IDは
  `dpl_7f6RZpUMAb5mKJpmPfiR7yy2Ai6M`、READY、`https://www.hinomarche.com`へalias済み。
- デプロイ直後にVercel CLIをlogoutし、`vercel link`が`.env.local`へ追加した
  `VERCEL_OIDC_TOKEN`も削除した。アカウント設定・支払い設定は変更していない。
- 公開環境を390x844で再確認。TOPと重点5ページは全て`clientWidth=scrollWidth=390`で横はみ出し0。
  重点5ページは各3比較カード・3販売先CTA・AI推定表記・重点導線を表示し、TOPを含む6ページで
  Amazon必須文言を維持した。
- 上記5URLのSearch Console優先申請も完了。次はサイト全体の200表示/50詳細/10真正移動まで
  データをためる。基準未満で商品順を変えず、広告出稿や追加有料再判定も行わない。
- 重点5ページに実際に表示される比較候補15枠を本番DBから読み取り監査。全ページで3候補が揃い、
  同一ページ内の重複と価格帯欠落は0件。5,000円以下ギフトの低価格帯には業務用・まとめ買い
  表記を含む候補もあるが、個別商品100表示前の差し替え・順変更は行っていない。
- 比較後の販売先CTAを一律の「価格・在庫を見る」から、購入時に確認すべき条件へ具体化した。
  ギフトは送料・包装条件、包丁は刃渡り・仕様、燕三条の水切りは設置寸法・在庫、今治の
  ふるさと納税は寄付条件・発送時期を表示する。リンク先・商品順・計測パラメータは変更していない。
  CTAには商品名を含むaria-labelも追加。lint・`tsc --noEmit`・Next.js本番buildは成功。
  コミット`6a3381f`を`main`へpushし、今回はVercelのGit連携で自動デプロイされた。
  公開済みの重点5ページすべてで対応する新CTA文言を確認した。

## 6. 外部API仕様(2026年の重要変更を含む)

### 楽天(2026年7月版。ネット上の古い記事に注意)
- エンドポイント: `https://openapi.rakuten.co.jp/ichibams/api/IchibaItem/Search/20260701`
  (旧 `app.rakuten.co.jp` は2026-05-14停止済み)
- 認証: `applicationId`(UUID) + `accessKey`(pk_...) を**両方クエリパラメータで**渡す
- **Refererが必須**。Node.jsのfetchではヘッダー直指定が無視されるため
  `referrer: "https://hinomarche.com/"` オプションで渡している(rakuten.ts参照)
- 楽天側のアプリ設定で「APIアクセススコープ→楽天市場API」と「許可されたWebサイト」の登録が必要(設定済み)
- レート: 約1リクエスト/秒に自制(ingest.tsのsleep(1100))
- 商品別の`postageFlag`、`startTime`/`endTime`、`pointRate`と実施期間を取得する。
  商品別ポイント情報は終了まで24時間以内になるとAPIから返らない場合がある。
  ショップ全体・楽天市場全体のキャンペーンは対象外

### 楽天の報酬リンク = 楽天アフィリエイト直
- 楽天ウェブサービスの`affiliateId`入力パラメータへ`RAKUTEN_AFFILIATE_ID`を渡す。
- 商品リンクはAPIが返す`affiliateUrl`を保存する。未返却時は通常の商品URLへフォールバックせず、
  その取り込みを失敗させて成果計測漏れを防ぐ。
- Amazon商品から楽天検索へ送る動的リンクと既存DB移行は、
  `https://hb.afl.rakuten.co.jp/hgc/<affiliateId>/?pc=<商品等のURL>&m=<同URL>`形式を使う。

### Amazon(旧PA-APIは2026-05-15廃止 → Creators API)
- トークン: `POST https://api.amazon.co.jp/auth/o2/token`(日本=認証情報バージョン3.3)、
  JSONボディ `{grant_type: "client_credentials", client_id, client_secret, scope: "creatorsapi::default"}`
- API: `POST https://creatorsapi.amazon/catalog/v1/searchItems`
  - ヘッダー: `Authorization: Bearer <token>, Version 3.3` / `x-marketplace: www.amazon.co.jp`
  - フィールドはlowerCamelCase(keywords, partnerTag, itemCount, resources)
  - 価格は `offersV2.listings[0].price.money.amount`
- ⚠️ **現在403 AssociateNotEligible**: アソシエイト画面に表示された
  「過去30日間に条件を満たす売上10件」のアクセス維持条件を満たすまで商品検索は使えない。
  **認証情報は正しい**(トークン発行は成功する)。
  ingest.tsはこの応答を検知してその回のAmazon収集を自動スキップする。
  資格を満たせばコード変更なしで自動的に収集が始まる設計。資格状態は日次ingestのたびに
  自動再確認し、条件達成または応答変更後に管理画面と収集ログを手動確認する。

### Claude API(AI判定)
- `claude-haiku-4-5` + `output_config.format`(json_schema)で構造化出力を強制
- 出力: score(0-100), evidence_type(産地表記|日本メーカー|生産国表記|推定),
  evidence_text(サイトにそのまま表示される), confidence, checks{origin, company, material}
- 判定基準はjudge.tsのSYSTEM_PROMPTに集約。**過大評価しない(情報不足は低め)が大原則**
- コスト: 約0.3〜0.5円/商品。判定は新商品のみ(価格更新にAIは使わない)

## 7. 収集パイプラインの動き

```
毎日03:00 JST台 (Vercel Cron → /api/cron/ingest、ローカルは npm run ingest)
1. 公開数が既定12件未満のカテゴリを少ない順に優先。判定待ちが目標分あれば商品API検索を省略し、
   既存候補を消化する。全カテゴリが目標到達後は1日4件ずつ日替わり巡回し、各1検索語で楽天(+資格回復後Amazon)を検索(30件/キーワード)
2. 新商品はINSERT、既存商品は商品名・説明・メーカー・ブランド・価格・画像・リンク等を更新。
   取得日時、判定材料の内容更新日時、価格取得日時、販促条件の取得日時は別々に保存する
3. 判定材料のSHA-256が変わった既存商品は旧判定を公開に使わず、再判定待ちへ戻す。
   020適用後はURLだけ200で維持し、`noindex,follow`、古いAI判定・販売リンク非表示とする
4. 未判定商品(is_published=falseかつjudgment_status=pending)を古い順に
   INGEST_MAX_NEW件(Vercel既定5、ローカル既定30)AI判定
5. 判定時ハッシュが現在の商品ハッシュと一致し、年・数値・製造地の明白な矛盾がない場合だけ
   全tierを公開する。矛盾検出時はblockedとして非公開を維持する
```

- 判定しきれない分はバックログとして翌日以降に自動消化される(取りこぼしなし)
- 024適用後は毎日4時台（日本時間）に `/api/cron/offers` が楽天商品をコードで最大30件再照会する。
  商品情報が一致する場合に価格・在庫を更新し、売り切れなら価格を取り下げる。確認できない商品の取得日は進めない。
  取得後30日以内の価格だけを「YYYY/MM/DD時点」と明示して掲載する。トップの高評価・注目両欄は季節外の贈答品を除外する
- `scripts/rejudge.ts` は「最新判定にチェックが無い商品」だけを再判定する
  (判定スキーマを変えたときに全件へ反映する用途。二重課金しない作り)
- `npm run audit:index-quality` はproducts全体を1000件単位で読み取り、current/pending/blocked、
  URL表示、404相当、technical index可否、editorial達成状況を集計する。
  商品ID・商品名・URLは出力せず、総数・除外数・理由別件数だけを表示する
- `npm run audit:editorial-priority` はtechnical品質を満たす商品から4テーマ各5件の編集候補を
  読み取り専用で集計する。商品ID・商品名・URLは出力せず、候補は人手確認済みと扱わない

## 8. 環境変数(.env.local / Vercelに同じものを設定)

| 変数 | 内容 |
|---|---|
| SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY | Supabase接続(service_roleはサーバー専用) |
| RAKUTEN_APP_ID / RAKUTEN_ACCESS_KEY | 楽天新API(アプリケーションID=UUID / アクセスキー=pk_...) |
| RAKUTEN_AFFILIATE_ID | 楽天ウェブサービス用アフィリエイトID |
| AMAZON_CREDENTIAL_ID / AMAZON_CREDENTIAL_SECRET | Creators API認証情報 |
| AMAZON_PARTNER_TAG | トラッキングID = **hinomarche-22**(旧yamatoll-22は使わない) |
| ANTHROPIC_API_KEY | AI判定用 |
| CRON_SECRET | Cronエンドポイント認証(VercelがAuthorizationヘッダーに付ける) |
| ANALYTICS_ADMIN_USERNAME / ANALYTICS_ADMIN_PASSWORD | `/admin/ranking` のBasic認証。未設定時は503で閉じる |
| INGEST_MAX_NEW | 1回の収集でAI判定する上限(Vercel既定5、ローカル既定30) |
| INGEST_CATEGORIES_PER_RUN | Vercelの1回の実行で処理するカテゴリ数(既定4) |
| INGEST_MIN_CATEGORY_PRODUCTS | 最低公開商品数(既定12)。不足カテゴリを自動優先 |
| INGEST_KEYWORDS_PER_CATEGORY | 1カテゴリあたりの検索語数(Vercel既定1、ローカル既定2) |
| INGEST_CATEGORY_SLUGS | ローカルで特定カテゴリだけ収集する場合のslug(カンマ区切り) |
| SHOW_LOW_TIER | falseで低スコア商品を非表示(既定true) |

**全部未設定でも動く**: デモモード(サンプル12商品)になる。UI開発はキーなしで可能。

運営ランキングは例外で、`ANALYTICS_ADMIN_PASSWORD` 未設定時は安全側に倒して利用不可。
`src/proxy.ts` が `/admin/:path*` だけを保護し、認証失敗時はDB問い合わせ前に401を返す。
検索登録・キャッシュを禁止し、画面は読み取り専用。公開ナビからリンクしない。
商品改善候補は100表示未満を判断せず、掲載強化は10移動以上かつ補正後CTR10%以上、
見直しは200表示以上かつ補正後CTR3%未満だけを候補化する。公開順位へは自動反映しない。

## 9. 絶対に守るルール(法令・規約対応。ユーザーの強い意向)

1. **言い切らない**: 「日本製の商品**だけ**を集めた」等の断定表現はNG(虚偽表示リスク)。
   「日本とのかかわりが深い商品を中心に」のニュアンスを守る
2. **AI判定は必ず「AI推定」であることとセットで表示**し、判定根拠(evidence_text)を添える。
   価格には取得日時を明示
3. **フッターのAmazon必須文言を消さない**:
   「Amazonのアソシエイトとして、ヒノマルシェは適格販売により収入を得ています。」
   (削除するとアソシエイト規約違反で提携解除リスク)
4. **2軸コンセプトはサイト上で語らない**: 「選ぶのはあなた次第」系の文言をユーザーに
   向けて書かない(運営側の意図であって、ユーザーへの説明は不要という方針)
5. 免責事項(/disclaimer)の「法令上責任を負うべき場合を除き」の限定文言は変えない
   (「一切責任を負わない」と言い切ると消費者契約法上かえって無効になりやすい)
6. `.env*` はGit管理外(.gitignoreで除外済み、.env.exampleのみ例外)。キーのハードコード禁止

## 10. デザインシステム

- パレット(globals.cssのCSS変数): washi(生成り#f6f2e9)/sumi(墨#221f1a)/
  hinomaru(緋#bc002d)/kin(金#b08d3e)/line(罫線#d9d2c0)。和紙質感のノイズ背景
- フォント: 見出しはヒラギノ明朝/Yu Mincho、本文はOS標準ゴシックを優先。初期描画を遅らせる
  日本語Webフォントは読み込まない
- スコアバッジ(ScoreRing): **全面塗りつぶし円**。赤(#bc002d)=90%以上/オレンジ(#b85700)=50-89/
  黄(#e8c04a)=~49。文字は赤・オレンジ=白、黄=墨。「100%で日の丸」がコンセプト
- 3要素チェック: ○(緋)=確認あり/△(金)=記載なし/✕(灰)=海外・該当せず
- モバイル: ヘッダーはロゴ行+ナビ行の2段(ナビ横スクロール)。フィルタはラベル上+チップ横スクロール
- モバイル商品カード: 2列を維持し、画像・商品名3行・価格・販売先レビュー・AI根拠3行・購入ボタンを優先。
  AIスコアは画像右下に重ね、3要素チェックは一覧では隠して商品詳細だけに表示する
- モバイル商品詳細: 価格・レビュー直後に主販売先ボタンを置き、スクロール中は画面下部にも価格と販売先ボタンを固定表示する。
  通常ボタン・固定ボタン・他モール検索は商品面の位置1〜3として匿名クリックを分けて計測する
- ユーザーのデザイン好み: 現状の高級和風は暫定OK。**本来はもっと大衆的・カジュアル志向**。
  将来リデザインの可能性あり

## 11. 相互送客ボタン(商品ページ)

- 主ボタン: 掲載元モールの商品ページ(affiliate_url)
- 副ボタン: 他モールの**商品名検索結果**へ(crosslinks.ts)。
  楽天商品→`amazon.co.jp/s?k=<クエリ>&tag=hinomarche-22`、Amazon商品→楽天検索(楽天直リンク)
  - クエリは商品名から【販促文言】を除去して先頭5語
  - 「同一商品とは限りません」の注記必須(誤認防止)
  - Amazon検索リンクの成約は売上実績になり、API資格条件の獲得導線を兼ねる
- TOP・カテゴリ・特集・産地・関連商品の各カードにも掲載元モールへの直接ボタンを表示。
  `/go/[id]?target=primary` を通すため、URL検証と匿名クリック集計は商品詳細と共通

## 12. 残作業(優先順)

1. 売上獲得施策の公開後、サイト全体がカード表示200・詳細閲覧50・真正の販売サイト移動10へ
   到達した時点で重点テーマ別のファネルを再集計。個別商品の順変更は各商品100表示以上から。
2. 断定語152件の再判定は完了。次段階の素材産地混同疑い339件（概算170円）と、入力外事実疑い
   44件（概算22円）は未実施。別段階として費用・対象を再確認し、ユーザー承認後だけ実行する
3. Amazonは`hinomarche-22`の条件を満たす売上を待ち、過去30日10件到達後にCreators APIを再確認する
4. Search Consoleが28日100表示または個別ページ30表示へ達したら、クエリ・ページ別にSEO改善を判断する
5. 防災・菓子・ペット・波佐見焼は内部候補のまま保持し、検索表示またはサイト内反応が増えるまで
   新規ガイドを公開しない
6. 検討中の未決事項: スコア帯フィルタの「高(80%〜)」とバッジ色の「赤(90%〜)」の境界不一致を
   揃えるか(ユーザー未回答)
7. `/deals` はローカル実装済み。本番公開前に019、020、021の順でSQL内容と影響を確認して適用し、
   その後の楽天取り込みで販促列を埋める。SQL適用、取り込み、デプロイはいずれも未実施

## 13. ハマりどころ(実際に踏んだ罠)

- **`.env.local`をユーザーがTextEditで編集すると古い内容で上書き事故が多発した**。
  変更はプログラム(sed等)で行い、ユーザーには手編集させないのが安全
- ネット上の楽天API/Amazon APIの記事は**2026年の刷新前の情報が大半**。この文書の§6が正
- Next.jsの`params`/`searchParams`はPromise(awaitが必要)。同梱docsを参照
- devサーバーは環境変数を起動時にしか読まない。.env.local変更後は再起動
- 楽天APIのRefererはfetchの`referrer`オプションで(ヘッダー直指定は無視される)
- Amazonの検索結果は`json.searchResult.items`、商品URLフィールドは`detailPageURL`(URLが大文字)
- tsxでのインラインスクリプトはトップレベルawait不可(CJS)。`import(...).then()`パターンを使う
- ローカルでの長時間バッチはMacのスリープで止まる。`caffeinate`併用か電源接続を案内する

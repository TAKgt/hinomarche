# ヒノマルシェ (hinomarche.com)

日本とのかかわりが深い商品を中心に集めたセレクト型アフィリエイトサイト。
楽天市場・AmazonのAPIから商品を自動収集し、Claude AIが「日本関連度」を判定根拠つきでスコア化して掲載する。
低スコア商品もスコアを明示して掲載し、「日本度は高いが価格も高い」「日本度は低いが手頃」の
2軸でユーザーが選べるのがコンセプト(※これは運営側の意図。サイト上でユーザーに向けて
「選ぶのはあなた」等と説明する文言は載せない方針)。
低スコア商品の表示は `SHOW_LOW_TIER=false` でいつでもオフにできる。
カテゴリの「注目順」はAI日本度に加えて検索順位・レビュー・料率などを加味する。
トップの高評価商品と注目商品は取得から30日以内の価格があるものを対象に、日本時間の月に合う商品を優先する。
商品詳細はProduct/BreadcrumbList構造化データを出力し、購入目的・商品別の特集と選び方の解説を
`/feature/*` で公開する。特集一覧は `/feature`、産地・工芸名別の一覧は `/region`、各7特集は `/region/*` で公開する。
特集商品は公開済みDBから条件に合うものを自動抽出する。
`/deals` では、楽天から直近48時間以内に取得した公開商品を、期間限定セール、送料無料、
商品別ポイントアップに自動分類する。終了した販促情報や古い取得情報は表示しない。
全ページにCSP等のセキュリティヘッダーを付与し、問い合わせ・計測JSONは同一オリジン確認と本文サイズ制限を行う。

※ コピーライティング注意: 「日本製の商品**だけ**を集めた」のような断定表現は使わない。
実際の生産国はAI推定であり、断定すると虚偽表示になるリスクがある。

- 設計書: `~/Claude/japan-ec-site/設計書.md`
- スタック: Next.js (App Router) + Tailwind v4 + Supabase + Claude Haiku

## いますぐ動かす(デモモード)

APIキーが一切なくても、サンプル商品12件で動作確認できます。

```bash
npm install
npm run dev
# http://localhost:3000
```

環境変数が未設定のときは自動的にデモモード(`src/data/demo-products.json` を表示)になります。

## 本番セットアップ手順

### 1. 環境変数を用意

```bash
cp .env.example .env.local
```

`.env.example` の各項目のコメントに、キーの入手先を書いてあります。

| キー | 入手先 |
|---|---|
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` | supabase.com → Project Settings → API。公開読み取りはanon、収集・書き込みはservice_role |
| `RAKUTEN_APP_ID` / `RAKUTEN_ACCESS_KEY` | webservice.rakuten.co.jp → アプリ情報 |
| `RAKUTEN_AFFILIATE_ID` | 楽天ウェブサービス → アフィリエイトIDの確認。楽天公式APIが返す直リンクに使用 |
| `AMAZON_CREDENTIAL_ID` / `AMAZON_CREDENTIAL_SECRET` / `AMAZON_PARTNER_TAG` | アソシエイト管理画面 → ツール → Creators API(旧PA-APIは2026年5月廃止) |
| `ANTHROPIC_API_KEY` | platform.claude.com → API Keys |
| `CRON_SECRET` | ランダムな長い文字列を自分で生成(例: `openssl rand -hex 32`) |
| `ANALYTICS_ADMIN_PASSWORD` | `/admin/ranking`専用。32バイト以上のランダム値をVercelだけに設定 |
| `NEXT_PUBLIC_SITE_URL` | 本番URL。通常は `https://www.hinomarche.com` |

### 2. Supabaseにテーブルを作る

Supabaseダッシュボード → SQL Editor に `supabase/schema.sql` の中身を貼り付けて実行。
23カテゴリまで自動で入ります。

既存DBに公開前セキュリティ強化だけを適用する場合は、SQL Editorで
`supabase/migrations/004_security_hardening.sql` を実行してください。
`products_with_judgment` ビューにRLSを効かせ、未公開商品の判定履歴が匿名キーから見えないようにします。
サイトマップは1時間ごとに再生成され、Cronで追加公開した商品も次の更新で反映されます。

TOP/カテゴリの「注目順」を有効にするには、続けて
`supabase/migrations/005_market_ranking.sql` も実行してください。

お問い合わせ保存先と匿名の販売サイト移動数を記録する場合は、続けて
`supabase/migrations/006_contact_messages.sql` と
`supabase/migrations/008_outbound_clicks.sql` を実行してください。
匿名の商品閲覧数とshadowランキングを使う場合は、続けて
`supabase/migrations/009_shadow_ranking.sql` を実行します。
商品カードの表示数、掲載面、表示位置を匿名で比較する場合は
`supabase/migrations/012_product_surface_metrics.sql` も実行します。
商品検索結果の表示位置も同じ匿名集計に含める場合は
`supabase/migrations/014_product_search_surface.sql` も実行します。検索語自体は保存しません。
計測テーブルにIPアドレス、Cookie、User-Agent等は保存しません。

商品内容の更新とAI判定の鮮度を分離する場合は、更新済みアプリをデプロイする前に
`supabase/migrations/019_product_judgment_freshness.sql` を実行します。
既存公開商品の表示は維持し、商品を次回取得した時点で判定入力ハッシュを段階的に補完します。
続けて `supabase/migrations/020_safe_product_page_urls.sql` を実行すると、商品名・説明・
メーカー・ブランドが変わった商品も既存URLを200で維持します。再判定中と矛盾保留中は
`noindex,follow` とし、古いAI判定と販売リンクは表示しません。年・数値・製造地および
同じ主張文脈の明白な競合を検出した判定は自動公開されません。019・020はいずれも、
本番適用前にSQL内容と影響を確認してください。

セール・送料無料・商品別ポイントアップ一覧を有効にする場合は、019・020の後に
`supabase/migrations/021_product_promotions.sql` を実行します。次回の商品取り込みから
楽天の販促条件が保存され、`/deals`へ自動反映されます。既存商品を推測で販促対象にはしません。

商品詳細の検索登録と楽天の価格・在庫更新には、022適用後に次の順でSQLを適用します。

1. `supabase/migrations/023_public_product_comparisons.sql` で公開済みの人手確認・独自比較を参照するビューを作ります。未適用の場合、商品詳細の登録候補は0件です。
2. `supabase/migrations/024_rakuten_offer_checks.sql` で商品コードごとの在庫確認結果と確認日時の列を追加します。既存行は次の確認まで未取得のままです。

### 3. 商品を収集する

```bash
npm run ingest
```

収集済みの判定待ち商品だけを追加で30件公開する場合。公開数が12件未満のカテゴリを自動優先します:

```bash
npm run judge:backlog
```

直近に収集した候補だけをカテゴリ指定で判定する場合は、`INGEST_CATEGORY_SLUGS` と
`INGEST_CREATED_AFTER`(ISO 8601)を一時指定します。既存の判定待ち商品は変更しません。

カテゴリの検索キーワードで楽天・Amazonを検索 → 新商品をAI判定 → 判定済み商品を自動公開(低スコアも公開)。
楽天商品は `RAKUTEN_AFFILIATE_ID` をAPIへ渡し、楽天公式のアフィリエイトURLを保存します。
同じ取得時に、送料込み・送料無料対象、セール期間、商品別ポイント倍率と期間も更新します。
1回の実行で判定するのは、ローカルは新規30件、Vercelは新規5件まで
(`INGEST_MAX_NEW`で変更可)。公開数が `INGEST_MIN_CATEGORY_PRODUCTS`(既定12件)未満の
カテゴリがある間は、公開数の少ない棚を優先します。判定待ち候補が目標数まで揃っている
カテゴリは商品APIを再検索せず、既存候補を需要順にAI判定して公開します。
全カテゴリが目標に達すると、Vercelでは1日4カテゴリの日替わり巡回へ戻ります。
カテゴリ内の検索語は週ごとに順送りし、カテゴリ巡回と周期が重なって同じ検索語へ
偏り続けないようにしています。
ローカルでは各カテゴリの検索語を1回2件ずつ巡回します
(`INGEST_KEYWORDS_PER_CATEGORY`で変更可)。カテゴリ増加後もAPI費用とCron時間が
急増しないための上限です。
ローカルで特定カテゴリだけ収集する場合は、実行時に
`INGEST_CATEGORY_SLUGS=smartphone,computer`のように指定できます。
`npm run dev` で実データが表示されるようになります。

既存DBの楽天リンクを楽天アフィリエイト直へ切り替える場合は、まず読み取り専用プレビューを実行します。

```bash
npm run migrate:rakuten-direct
```

書き込みは、プレビューで確認した総件数・公開件数・変更件数と承認トークンをすべて指定した場合だけ
実行されます。実行前に全URLを `.backups/rakuten-affiliate/` へ保存し、商品内容・判定・
公開状態・ランキングは変更しません。

AI判定ポリシーの変更時は、課金の発生しない回帰テストを先に実行します。

```bash
npm run test:judge
npm run test:freshness
npm run test:index-quality
npm run test:editorial-priority
npm run test:editorial-evidence
```

素材産地の明記がない場合は素材チェックを不明に戻し、入力にない事実や断定語を含む根拠を
保存しない安全弁を設けています。このテストは既存商品の再判定を行いません。

公開商品ページのindex品質を安全に監査する場合:

```bash
npm run audit:index-quality
npm run audit:editorial-priority
```

products全体をページングし、最終確認日、AI判定鮮度、販売元の商品参照、情報整合性、
販売状態をtechnical基準として集計します。一次情報URL・原文抜粋・取得日・人手確認・
独自比較情報はeditorial基準として別集計し、販売元リンクを一次情報出典とは扱いません。
商品ID・商品名・URLは表示しません。商品詳細の検索登録には両基準の通過と、現在の商品情報に対応する公開済みの比較が必要です。
条件を欠く場合は同じURLで`noindex,follow`を出し、sitemapから除外します。販売先リンクはtechnical基準で判定します。

公開商品の再確認順を、鮮度期限・サイト内ファネル・4つの優先テーマから
読み取り専用で計画する場合:

```bash
npm run plan:freshness-priority -- --focus-theme=tsubame_kitchen --limit=30
npm run monitor:access-health
```

どちらも商品ID・商品名・URLを出力せず、外部商品API、DB書き込み、AI判定、
商品順、shadowランキングを変更しません。サイト内計測が読めない場合は0件にせず
`unavailable`と`null`で返します。Search Console・GA4・Core Web Vitalsは、この
ローカルコマンドが取得したとは扱わず、既存権限で別途読み取り確認します。
`plan:freshness-priority`は、期限直前の商品を保護しつつ、鮮度だけが原因でtechnical対象から
外れた商品を優先テーマと観測済み需要から最大30件に絞るdry-runです。実際の再取得は
下記pilotの別承認フローで行います。

燕三条・調理器具を対象に、1カテゴリ・1検索語・最大30件で商品鮮度を確認するpilotは、
まず既定の読み取り専用dry-runを実行します。

```bash
npm run pilot:index-refresh
```

既定動作はカテゴリ設定と匿名件数をDBから読むだけで、楽天商品API、DB書き込み、AI判定を
実行しません。外部previewは、対象と上限を明示し、dry-runが返した承認トークンを指定した
場合だけ楽天APIを1回読み取ります。DB書き込みとAI判定は0件です。

```bash
npm run pilot:index-refresh -- --external-preview \
  --category=kitchen \
  --keyword='燕三条 調理器具' \
  --limit=30 \
  --approval-token='<dry-runが返したpreview承認トークン>'
```

DB更新は外部previewとは別承認です。previewが返す匿名件数、fingerprint、実行承認トークンを
すべて指定し、同じ結果を再取得できた場合だけ、現在公開中の既存商品を上限30件で更新します。
新規・現在非公開・カテゴリ外の商品は更新せず、追加・削除、AI API、商品順、shadowランキングも
変更しません。更新前バックアップとrollbackトークンはローカルの`.backups/index-refresh-pilot/`
に権限600で保存します。実行引数とrollback手順は
`article-work/access-growth-2026-08-23/01-index-refresh-pilot.md`を参照してください。

`022_product_editorial_evidence.sql`は人手確認した一次情報をAI判定と分離して保存するための
マイグレーションで、2026-08-09に本番適用済みです。既存商品は更新せず、匿名権限からの
直接参照を許可しません。適用・権限検証とロールバック手順は
`article-work/editorial-priority-2026-08-09/08-migration-review.md`を参照してください。

### 4. Vercelにデプロイ

1. GitHubにpush → vercel.com でImport
2. 環境変数(`.env.local` と同じもの)をVercelのプロジェクト設定に登録
   - `SUPABASE_ANON_KEY` と `NEXT_PUBLIC_SITE_URL=https://www.hinomarche.com` も忘れずに設定
3. `vercel.json` のCron設定により、毎日日本時間の3時台に `/api/cron/ingest`、
   4時台に `/api/cron/offers`、5時台に `/api/cron/ranking` が自動実行される
   (VercelがCRON_SECRETを`Authorization`ヘッダーに付けて叩く)
4. Settings > Domains で `hinomarche.com` を追加し、ドメイン側のネームサーバー/DNSを案内どおり設定

価格・在庫確認用Cronは、前回取得から7日以上たった公開中の楽天商品を、商品コードで1日最大30件再照会します。
季節商品6件、トップ候補5件、特集候補6件、カテゴリ上位7件を上限に重複を除き、残りを全体巡回に使います。
APIの応答時間や失敗によって実際の確認件数は変動します。対象すべての7日以内の更新を保証するものではありません。

- 在庫切れは価格を取り下げ、該当なし・通信失敗・更新競合の場合は取得日を進めません。
- 判定材料が変わった場合は、同じ商品コード・同じ楽天の商品URL・説明欄の応答を確認できた場合だけ新しい情報を保存します。
  その際は旧判定を非表示にし、既存URLは200・noindexで維持します。offers自体はAIを呼び出しません。
  再判定は従来の通常収集の判定枠を使うため、稼働後は従来どおり判定費用がかかり得ます。
- 戻り値の updated は保存成功数で、うち pending が再判定待ち、outOfStock が在庫切れです。changed は同一性などを確認できず更新を見送った件数です。
- 自動掲載のトップ、カテゴリ、特集、産地、注目・高評価欄には直近30日以内の価格が必要です。価格が揃うまで空の一覧が生じ得るため、
  本番切替前に主要カテゴリの対象件数を確認します。日付を伴う販促は常設欄から外し、米の検索年産は日本時間の9月に切り替えます。
  商品名にない産年は補いません。収集の検索語だけを変換し、DBのキーワード設定は保持します。
- 食品は通常購入を既定とし、返礼品は /category/food?purchase=donation で表示します。絞り込みはnoindex,follow、
  通常の2ページ目以降はページごとに正規URLを設定します。
- 解説記事の初公開日は記録が確認できたものに限ります。出典の確認日は公開日・更新日と区別します。

ランキング用Cronは `commercial-v2` の候補順位を収集と独立して計算し、
`ranking_snapshots` に `shadow` として保存します。shadow期間中はサイトの表示順を変更しません。

### 5. 非公開の運営ランキング

`/admin/ranking` では、直近28日の商品カード表示・掲載面からの販売サイト移動・CTRとshadow候補順位を確認できます。
`/admin/collections` では、各特集・産地の掲載面ごとの表示・移動実績を比較できます。
`/admin/surfaces` では、掲載面・表示位置ごとのCTRを比較し、位置による有利不利を確認できます。
`/admin/funnel` では、商品別のカード表示・詳細閲覧・販売サイト移動を比較できます。
3段階は詳細導線の初回計測以降の共通期間(最大28日)に揃え、開始7日未満は改善判定を出しません。
新しい個人情報やCookieは収集せず、既存の匿名集計のみを使います。
30反応・3移動以上のコレクションだけにshadow候補を出し、公開順は自動変更しません。
公開サイトからのリンクはなく、`ANALYTICS_ADMIN_PASSWORD` が未設定なら503で閉じます。
Basic認証のユーザー名は既定で `hinomarche` です
(`ANALYTICS_ADMIN_USERNAME` で変更可)。検索エンジン登録とブラウザキャッシュは禁止しています。
この画面は読み取り専用で、表示順位や商品データを変更しません。

※ Vercel無料(Hobby)プランは各Cronが1日1回・実行時刻は指定時間内で最大59分の幅があり、
関数実行は最大60秒です。
収集が時間内に終わらない場合は `INGEST_MAX_NEW` を小さくするか、ローカルで `npm run ingest` を回してください。

## カテゴリの増やし方(コード変更不要)

SupabaseのSQL Editorで categories を操作するだけ:

```sql
-- フェーズ2カテゴリを有効化
update categories set is_active = true where slug in ('towel', 'stationery');

-- 検索キーワードを追加
update categories
set search_keywords = search_keywords || '["山中漆器"]'::jsonb
where slug = 'kitchen';
```

次回の収集(Cronまたは `npm run ingest`)から反映されます。

## 構成

```
src/
  app/                  ページ(トップ / category / product / about / api/cron/ingest)
  components/           ProductCard, ScoreRing(日の丸スコアゲージ)
  lib/
    db.ts               データ層(Supabase / デモモード自動切替)
    rakuten.ts          楽天市場API + 楽天アフィリエイト直リンク
    amazon.ts           Amazon Creators API(2026年仕様、OAuth2)
    judge.ts            Claude Haiku 日本関連度判定(構造化出力)
    ingest.ts           収集パイプライン
  data/demo-products.json  デモ商品
scripts/ingest.ts       ローカル収集: npm run ingest
scripts/migrate-rakuten-direct-links.ts 既存楽天リンクの承認制移行
supabase/schema.sql     DBスキーマ(SQL Editorで実行)
vercel.json             日次Cron設定
```

## 法令対応で守っていること(変更時に注意)

- スコアには必ず「**AI推定**」と明記し、判定根拠を添える(景品表示法・優良誤認の回避)
- 「日本製」と断定表記するのは evidence_type が産地表記のときだけ
- 価格には取得日時を表示(モール規約の価格鮮度ルール)
- 全ページフッターにアフィリエイト参加の明示(ステマ規制対応)
- 低スコア商品も掲載するが、スコアと根拠(例: 「生産国: 中国と明記」)を必ず表示する

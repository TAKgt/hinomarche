-- 商品コードによる楽天の在庫確認結果。過去の価格から在庫の有無は推測しない。
begin;

alter table public.products
  add column if not exists rakuten_in_stock boolean,
  add column if not exists rakuten_stock_checked_at timestamptz;

comment on column public.products.rakuten_in_stock is
  '商品コードで確認した時点の在庫フラグ。確認後に取得した情報は優先し、現在の在庫は保証しない。';

commit;

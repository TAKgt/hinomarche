-- 022適用後。商品詳細とsitemapで同じ公開根拠を取得する。
-- 既存の公開RPCが人手確認、出典種別、商品ハッシュ、最新の整合性を検査する。
begin;

create or replace view public.public_product_comparisons
with (security_invoker = true) as
select
  p.id as product_id,
  p.judgment_input_hash as product_input_hash,
  e.claim_text,
  e.source_name,
  e.source_url,
  e.source_excerpt,
  e.retrieved_at,
  e.human_checked_at,
  e.has_independent_comparison,
  e.updated_at
from public.products p
cross join lateral (
  select *
  from public.get_public_product_evidence(p.id)
  where has_independent_comparison
  order by human_checked_at desc, id desc
  limit 1
) e
where p.is_published
  and p.judgment_status = 'current'
  and p.judgment_input_hash is not null;

revoke all on public.public_product_comparisons from public, anon, authenticated;
grant select on public.public_product_comparisons to anon, authenticated, service_role;

commit;

-- ロールバック（022を戻す場合も先に実施）
-- drop view if exists public.public_product_comparisons;

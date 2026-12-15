-- 001_partage_famille.sql — Partage des progrès entre appareils (ADR-008).
-- Une ligne par famille : l'empreinte SHA-256 du code famille et l'instantané JSON des données.
-- La table est FERMÉE (RLS activée, aucune règle) : on n'y accède que par les deux fonctions ci-dessous,
-- qui exigent le code. Ne donne jamais de droit direct sur la table au rôle anon.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.mlew_familles (
  code_empreinte text primary key,
  donnees jsonb not null,
  mis_a_jour timestamptz not null default now()
);
alter table public.mlew_familles enable row level security;
revoke all on public.mlew_familles from anon, authenticated;

create or replace function public.mlew_lire(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_code is null or length(p_code) < 20 or length(p_code) > 64 then
    raise exception 'code invalide';
  end if;
  return (select f.donnees from public.mlew_familles f
          where f.code_empreinte = encode(extensions.digest(p_code, 'sha256'), 'hex'));
end;
$$;

create or replace function public.mlew_ecrire(p_code text, p_donnees jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_code is null or length(p_code) < 20 or length(p_code) > 64 then
    raise exception 'code invalide';
  end if;
  if p_donnees is null or pg_column_size(p_donnees) > 300000 then
    raise exception 'données trop grosses';
  end if;
  insert into public.mlew_familles (code_empreinte, donnees, mis_a_jour)
  values (encode(extensions.digest(p_code, 'sha256'), 'hex'), p_donnees, now())
  on conflict (code_empreinte) do update set donnees = excluded.donnees, mis_a_jour = now();
end;
$$;

revoke all on function public.mlew_lire(text) from public;
revoke all on function public.mlew_ecrire(text, jsonb) from public;
grant execute on function public.mlew_lire(text) to anon;
grant execute on function public.mlew_ecrire(text, jsonb) to anon;

-- Défait 20261229_console.sql. Efface les ventes saisies à la main ; ne touche ni à PULSE, ni à KŌMØ ØNE.
drop function if exists public.console_vue(), public.console_vente_ajouter(date, text, integer, integer), public.console_vente_retirer(bigint), public.console_objectif(integer);
drop function if exists private.console_ouverte(), private.console_programme(text);
drop table if exists private.console_ventes, private.console_reglages, private.console_access;

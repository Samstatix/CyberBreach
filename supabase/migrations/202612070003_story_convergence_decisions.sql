-- Phase 119: register the three reflective choices in the cross-faction convergence.
-- The existing save RPC validates these rows; no answer is correct and no XP is awarded.
insert into public.story_reflection_choice_catalog(campaign_id, decision_id, choice_id) values
  ('convergence','convergence-01','convergence-preserve-sources'),
  ('convergence','convergence-01','convergence-cross-check-claims'),
  ('convergence','convergence-01','convergence-publish-unknowns'),
  ('convergence','convergence-02','convergence-independent-custodian'),
  ('convergence','convergence-02','convergence-joint-observers'),
  ('convergence','convergence-02','convergence-verify-before-release'),
  ('convergence','convergence-03','convergence-observe-first'),
  ('convergence','convergence-03','convergence-controlled-model'),
  ('convergence','convergence-03','convergence-shared-charter')
on conflict (decision_id, choice_id) do update set campaign_id = excluded.campaign_id, is_active = true;

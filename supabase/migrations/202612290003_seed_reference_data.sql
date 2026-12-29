-- ============================================================================
-- KMA JURIDIQUE — Migration 0003 : Données de référence (Seed non fictif)
-- Contient uniquement les référentiels métier validés (domaines, types de
-- prestations, workflows par défaut, catégories blog et paramètres système).
-- Aucun compte de test ni donnée client fictive n'est inséré ici.
-- ============================================================================

INSERT INTO public.legal_domains (slug, code, name, description, sort_order) VALUES
  ('droit-penal', '01', 'Droit pénal', 'Assistance, conseil et défense en matière pénale.', 1),
  ('droit-civil', '02', 'Droit civil', 'Contrats, obligations, responsabilité civile et patrimoine.', 2),
  ('droit-du-travail', '03', 'Droit du travail', 'Relations individuelles et collectives de travail.', 3),
  ('droit-minier', '04', 'Droit minier', 'Accompagnement réglementaire et contractuel du secteur minier.', 4),
  ('droit-des-affaires', '05', 'Droit des affaires', 'Vie des sociétés, contrats commerciaux et prévention des litiges.', 5),
  ('droit-de-la-famille', '06', 'Droit de la famille', 'Statut personnel, union, filiation et successions.', 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.legal_case_types (slug, name, description, sort_order) VALUES
  ('contentieux', 'Contentieux', 'Représentation et défense devant les juridictions.', 1),
  ('consultation', 'Consultation', 'Analyse juridique ponctuelle ou écrite.', 2),
  ('redaction-juridique', 'Rédaction juridique', 'Rédaction et revue d''actes, contrats ou courriers.', 3),
  ('assistance-juridique', 'Assistance juridique ou administrative', 'Accompagnement auprès des administrations et partenaires.', 4),
  ('negociation', 'Négociation', 'Assistance dans les pourparlers et sécurisation d''accords.', 5),
  ('reglement-amiable', 'Règlement amiable', 'Médiation, conciliation et résolution hors contentieux.', 6)
ON CONFLICT (slug) DO NOTHING;

-- Workflows par défaut
INSERT INTO public.workflow_templates (case_type_id, name, description, is_default)
SELECT id, 'Workflow Contentieux', 'Étapes standard d''un dossier contentieux.', true
FROM public.legal_case_types WHERE slug = 'contentieux'
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.workflow_templates (case_type_id, name, description, is_default)
SELECT id, 'Workflow Consultation & Conseil', 'Étapes standard d''une consultation juridique.', true
FROM public.legal_case_types WHERE slug = 'consultation'
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.workflow_templates (case_type_id, name, description, is_default)
SELECT id, 'Workflow Rédaction & Assistance', 'Étapes standard pour la rédaction d''actes ou l''assistance.', true
FROM public.legal_case_types WHERE slug = 'redaction-juridique'
ON CONFLICT (name) DO NOTHING;

-- Étapes Workflow Contentieux
INSERT INTO public.workflow_steps (workflow_template_id, code, label, client_visible_label, sort_order, is_terminal)
SELECT wt.id, v.code, v.label, v.client_label, v.sort_order, v.is_terminal
FROM public.workflow_templates wt
CROSS JOIN (VALUES
  ('intake', 'Réception et étude initiale', 'Dossier en cours d''étude initiale', 1, false),
  ('pieces', 'Collecte et vérification des pièces', 'Collecte des pièces justificatives', 2, false),
  ('preparation', 'Préparation des actes et conclusions', 'Préparation juridique en cours', 3, false),
  ('filing', 'Dépôt / Saisine de la juridiction', 'Procédure introduite', 4, false),
  ('hearing', 'Audiences et débats', 'Phase d''audience', 5, false),
  ('deliberation', 'Mise en délibéré / Attente décision', 'Décision en attente', 6, false),
  ('execution', 'Exécution / Voies de recours', 'Suivi post-décision', 7, false),
  ('closed', 'Clôture du dossier', 'Dossier clôturé', 8, true)
) AS v(code, label, client_label, sort_order, is_terminal)
WHERE wt.name = 'Workflow Contentieux'
ON CONFLICT (workflow_template_id, code) DO NOTHING;

-- Étapes Workflow Consultation & Conseil
INSERT INTO public.workflow_steps (workflow_template_id, code, label, client_visible_label, sort_order, is_terminal)
SELECT wt.id, v.code, v.label, v.client_label, v.sort_order, v.is_terminal
FROM public.workflow_templates wt
CROSS JOIN (VALUES
  ('review', 'Examen préalable de la demande', 'Demande en cours d''examen', 1, false),
  ('clarification', 'Demande de précisions / pièces', 'Précisions attendues', 2, false),
  ('analysis', 'Analyse juridique', 'Analyse en cours', 3, false),
  ('delivery', 'Restitution de l''avis', 'Avis communiqué', 4, false),
  ('closed', 'Consultation clôturée', 'Consultation clôturée', 5, true)
) AS v(code, label, client_label, sort_order, is_terminal)
WHERE wt.name = 'Workflow Consultation & Conseil'
ON CONFLICT (workflow_template_id, code) DO NOTHING;

-- Étapes Workflow Rédaction & Assistance
INSERT INTO public.workflow_steps (workflow_template_id, code, label, client_visible_label, sort_order, is_terminal)
SELECT wt.id, v.code, v.label, v.client_label, v.sort_order, v.is_terminal
FROM public.workflow_templates wt
CROSS JOIN (VALUES
  ('scoping', 'Cadrage du besoin', 'Cadrage initial', 1, false),
  ('drafting', 'Rédaction du projet', 'Rédaction en cours', 2, false),
  ('validation', 'Relecture et validation', 'Relecture et finalisation', 3, false),
  ('delivered', 'Remise du document final', 'Document final remis', 4, false),
  ('closed', 'Mission clôturée', 'Mission clôturée', 5, true)
) AS v(code, label, client_label, sort_order, is_terminal)
WHERE wt.name = 'Workflow Rédaction & Assistance'
ON CONFLICT (workflow_template_id, code) DO NOTHING;

-- Catégories blog
INSERT INTO public.blog_categories (slug, name, description) VALUES
  ('droit-penal', 'Droit pénal', 'Publications relatives au droit pénal.'),
  ('droit-civil', 'Droit civil', 'Publications relatives au droit civil.'),
  ('droit-du-travail', 'Droit du travail', 'Publications relatives au droit du travail.'),
  ('droit-minier', 'Droit minier', 'Publications relatives au droit minier.'),
  ('droit-des-affaires', 'Droit des affaires', 'Publications relatives au droit des affaires.'),
  ('droit-de-la-famille', 'Droit de la famille', 'Publications relatives au droit de la famille.'),
  ('actualites-cabinet', 'Vie du cabinet', 'Notes institutionnelles et annonces du cabinet.')
ON CONFLICT (slug) DO NOTHING;

-- Paramètres système par défaut
INSERT INTO public.system_settings (key, value, description) VALUES
  ('cabinet_identity', '{
    "displayName": "KABILA MUTEKE ARMEL — AVOCAT",
    "leadLawyer": "Me KABILA MUTEKE ARMEL",
    "barAssociation": "Barreau du Lualaba",
    "locationLabel": "Kolwezi, Lualaba — RDC",
    "email": "kabilaarmel@gmail.com",
    "timezone": "Africa/Lubumbashi"
  }'::jsonb, 'Identité institutionnelle officielle du cabinet.'),
  ('messaging_auto_ack', '{
    "enabled": true,
    "message": "Accusé de réception automatique : votre message a bien été enregistré sur la messagerie sécurisée de Me KABILA MUTEKE ARMEL. Il sera examiné dès que possible, sans garantie de réponse immédiate."
  }'::jsonb, 'Accusé de réception automatique de la messagerie 24h/24.'),
  ('document_policy', '{
    "maxUploadBytes": 20971520,
    "allowedExtensions": [".pdf", ".docx", ".doc", ".jpg", ".jpeg", ".png", ".webp", ".txt"],
    "signedUrlTtlSeconds": 300,
    "antivirusProvider": "unconfigured"
  }'::jsonb, 'Politique de sécurité et de conservation documentaire.')
ON CONFLICT (key) DO NOTHING;

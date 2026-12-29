-- ============================================================================
-- KMA JURIDIQUE — Migration 0002 : Sécurité Row Level Security (RLS) & Storage
-- Confidentialité absolue : aucun accès croisé entre clients, aucune visibilité
-- des notes internes, des documents non partagés ni des paramètres admin.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- FONCTIONS HELPER (SECURITY DEFINER)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_user_active()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ur.role
  FROM public.user_roles ur
  WHERE ur.user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_lawyer()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_user_active()
    AND public.current_user_role() = 'AVOCAT';
$$;

CREATE OR REPLACE FUNCTION public.is_active_client()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_user_active()
    AND public.current_user_role() = 'CLIENT';
$$;

CREATE OR REPLACE FUNCTION public.current_client_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.id
  FROM public.clients c
  WHERE c.user_id = auth.uid()
    AND c.is_archived = false
    AND COALESCE(c.portal_status, 'active') = 'active'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.can_client_access_document(target_document_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.document_shares ds
    WHERE ds.document_id = target_document_id
      AND ds.client_id = public.current_client_id()
      AND ds.revoked_at IS NULL
      AND (ds.expires_at IS NULL OR ds.expires_at > timezone('utc', now()))
  )
  OR EXISTS (
    SELECT 1
    FROM public.documents d
    WHERE d.id = target_document_id
      AND d.client_id = public.current_client_id()
      AND d.source = 'client_submission'
  );
$$;

-- ----------------------------------------------------------------------------
-- ACTIVATION RLS SUR TOUTES LES TABLES
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_case_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_stage_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_post_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- POLITIQUES RLS — IDENTITÉ
-- ----------------------------------------------------------------------------
CREATE POLICY profiles_select ON public.profiles FOR SELECT
  USING (public.is_lawyer() OR id = auth.uid());

CREATE POLICY profiles_update_self ON public.profiles FOR UPDATE
  USING (public.is_lawyer() OR id = auth.uid())
  WITH CHECK (
    public.is_lawyer()
    OR (
      id = auth.uid()
      AND account_status = (SELECT p.account_status FROM public.profiles p WHERE p.id = auth.uid())
    )
  );

CREATE POLICY profiles_insert_lawyer ON public.profiles FOR INSERT
  WITH CHECK (public.is_lawyer());

CREATE POLICY user_roles_select ON public.user_roles FOR SELECT
  USING (public.is_lawyer() OR user_id = auth.uid());

CREATE POLICY user_roles_manage_lawyer ON public.user_roles FOR ALL
  USING (public.is_lawyer())
  WITH CHECK (public.is_lawyer());

-- CLIENTS
CREATE POLICY clients_lawyer_all ON public.clients FOR ALL
  USING (public.is_lawyer())
  WITH CHECK (public.is_lawyer());

CREATE POLICY clients_client_select ON public.clients FOR SELECT
  USING (public.is_active_client() AND user_id = auth.uid());

CREATE POLICY client_contacts_lawyer_all ON public.client_contacts FOR ALL
  USING (public.is_lawyer())
  WITH CHECK (public.is_lawyer());

CREATE POLICY client_invitations_lawyer_all ON public.client_invitations FOR ALL
  USING (public.is_lawyer())
  WITH CHECK (public.is_lawyer());

-- ----------------------------------------------------------------------------
-- POLITIQUES RLS — RÉFÉRENTIELS & WORKFLOWS
-- ----------------------------------------------------------------------------
CREATE POLICY legal_domains_read ON public.legal_domains FOR SELECT
  USING (true);
CREATE POLICY legal_domains_lawyer_write ON public.legal_domains FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY legal_case_types_read ON public.legal_case_types FOR SELECT
  USING (true);
CREATE POLICY legal_case_types_lawyer_write ON public.legal_case_types FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY workflow_templates_read ON public.workflow_templates FOR SELECT
  USING (public.is_lawyer() OR public.is_active_client());
CREATE POLICY workflow_templates_lawyer_write ON public.workflow_templates FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY workflow_steps_read ON public.workflow_steps FOR SELECT
  USING (public.is_lawyer() OR public.is_active_client());
CREATE POLICY workflow_steps_lawyer_write ON public.workflow_steps FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- ----------------------------------------------------------------------------
-- POLITIQUES RLS — DOSSIERS
-- ----------------------------------------------------------------------------
CREATE POLICY legal_cases_lawyer_all ON public.legal_cases FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY legal_cases_client_select ON public.legal_cases FOR SELECT
  USING (
    public.is_active_client()
    AND client_id = public.current_client_id()
    AND is_visible_to_client = true
  );

CREATE POLICY case_status_history_lawyer_all ON public.case_status_history FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY case_status_history_client_select ON public.case_status_history FOR SELECT
  USING (
    public.is_active_client()
    AND is_published_to_client = true
    AND EXISTS (
      SELECT 1 FROM public.legal_cases c
      WHERE c.id = case_id AND c.client_id = public.current_client_id() AND c.is_visible_to_client = true
    )
  );

CREATE POLICY case_stage_history_lawyer_all ON public.case_stage_history FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY case_stage_history_client_select ON public.case_stage_history FOR SELECT
  USING (
    public.is_active_client()
    AND is_published_to_client = true
    AND EXISTS (
      SELECT 1 FROM public.legal_cases c
      WHERE c.id = case_id AND c.client_id = public.current_client_id() AND c.is_visible_to_client = true
    )
  );

CREATE POLICY case_parties_lawyer_all ON public.case_parties FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY case_parties_client_select ON public.case_parties FOR SELECT
  USING (
    public.is_active_client()
    AND is_visible_to_client = true
    AND EXISTS (
      SELECT 1 FROM public.legal_cases c
      WHERE c.id = case_id AND c.client_id = public.current_client_id() AND c.is_visible_to_client = true
    )
  );

CREATE POLICY case_events_lawyer_all ON public.case_events FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY case_events_client_select ON public.case_events FOR SELECT
  USING (
    public.is_active_client()
    AND is_visible_to_client = true
    AND EXISTS (
      SELECT 1 FROM public.legal_cases c
      WHERE c.id = case_id AND c.client_id = public.current_client_id() AND c.is_visible_to_client = true
    )
  );

-- NOTES INTERNES : STRICTEMENT RÉSERVÉES À L'AVOCAT
CREATE POLICY case_notes_lawyer_only ON public.case_notes FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- TÂCHES : STRICTEMENT RÉSERVÉES À L'AVOCAT
CREATE POLICY tasks_lawyer_only ON public.tasks FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- ----------------------------------------------------------------------------
-- POLITIQUES RLS — DOCUMENTS & GÉNÉRATION
-- ----------------------------------------------------------------------------
CREATE POLICY documents_lawyer_all ON public.documents FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY documents_client_select ON public.documents FOR SELECT
  USING (public.is_active_client() AND public.can_client_access_document(id));

CREATE POLICY documents_client_insert ON public.documents FOR INSERT
  WITH CHECK (
    public.is_active_client()
    AND client_id = public.current_client_id()
    AND source = 'client_submission'
    AND review_status = 'pending_review'
    AND visibility = 'private'
  );

CREATE POLICY document_versions_lawyer_all ON public.document_versions FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY document_versions_client_select ON public.document_versions FOR SELECT
  USING (public.is_active_client() AND public.can_client_access_document(document_id));

CREATE POLICY document_versions_client_insert ON public.document_versions FOR INSERT
  WITH CHECK (
    public.is_active_client()
    AND EXISTS (
      SELECT 1 FROM public.documents d
      WHERE d.id = document_id
        AND d.client_id = public.current_client_id()
        AND d.source = 'client_submission'
    )
  );

CREATE POLICY document_reviews_lawyer_all ON public.document_reviews FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY document_reviews_client_select ON public.document_reviews FOR SELECT
  USING (public.is_active_client() AND public.can_client_access_document(document_id));

CREATE POLICY document_shares_lawyer_all ON public.document_shares FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY document_shares_client_select ON public.document_shares FOR SELECT
  USING (
    public.is_active_client()
    AND client_id = public.current_client_id()
    AND revoked_at IS NULL
  );

CREATE POLICY document_templates_lawyer_only ON public.document_templates FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY document_generations_lawyer_only ON public.document_generations FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- ----------------------------------------------------------------------------
-- POLITIQUES RLS — CONSULTATIONS & AGENDA
-- ----------------------------------------------------------------------------
CREATE POLICY consultations_lawyer_all ON public.consultation_requests FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY consultations_client_select ON public.consultation_requests FOR SELECT
  USING (
    public.is_active_client()
    AND (client_id = public.current_client_id() OR submitted_by = auth.uid())
  );

CREATE POLICY consultations_client_insert ON public.consultation_requests FOR INSERT
  WITH CHECK (
    public.is_active_client()
    AND client_id = public.current_client_id()
    AND submitted_by = auth.uid()
    AND status = 'new'
  );

CREATE POLICY calendar_events_lawyer_all ON public.calendar_events FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY calendar_events_client_select ON public.calendar_events FOR SELECT
  USING (
    public.is_active_client()
    AND client_id = public.current_client_id()
    AND is_visible_to_client = true
  );

-- ----------------------------------------------------------------------------
-- POLITIQUES RLS — MESSAGERIE & NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE POLICY conversations_lawyer_all ON public.conversations FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY conversations_client_select ON public.conversations FOR SELECT
  USING (public.is_active_client() AND client_id = public.current_client_id());

CREATE POLICY conversations_client_insert ON public.conversations FOR INSERT
  WITH CHECK (public.is_active_client() AND client_id = public.current_client_id());

CREATE POLICY conversations_client_update ON public.conversations FOR UPDATE
  USING (public.is_active_client() AND client_id = public.current_client_id())
  WITH CHECK (public.is_active_client() AND client_id = public.current_client_id());

CREATE POLICY messages_lawyer_all ON public.messages FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY messages_client_select ON public.messages FOR SELECT
  USING (
    public.is_active_client()
    AND EXISTS (
      SELECT 1 FROM public.conversations cv
      WHERE cv.id = conversation_id AND cv.client_id = public.current_client_id()
    )
  );

CREATE POLICY messages_client_insert ON public.messages FOR INSERT
  WITH CHECK (
    public.is_active_client()
    AND sender_id = auth.uid()
    AND sender_role = 'CLIENT'
    AND EXISTS (
      SELECT 1 FROM public.conversations cv
      WHERE cv.id = conversation_id AND cv.client_id = public.current_client_id()
    )
  );

CREATE POLICY message_attachments_lawyer_all ON public.message_attachments FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY message_attachments_client_select ON public.message_attachments FOR SELECT
  USING (
    public.is_active_client()
    AND EXISTS (
      SELECT 1 FROM public.messages m
      JOIN public.conversations cv ON cv.id = m.conversation_id
      WHERE m.id = message_id AND cv.client_id = public.current_client_id()
    )
  );

CREATE POLICY message_attachments_client_insert ON public.message_attachments FOR INSERT
  WITH CHECK (
    public.is_active_client()
    AND EXISTS (
      SELECT 1 FROM public.messages m
      JOIN public.conversations cv ON cv.id = m.conversation_id
      WHERE m.id = message_id AND cv.client_id = public.current_client_id() AND m.sender_id = auth.uid()
    )
  );

CREATE POLICY notifications_select ON public.notifications FOR SELECT
  USING (public.is_lawyer() OR recipient_user_id = auth.uid());

CREATE POLICY notifications_update_own ON public.notifications FOR UPDATE
  USING (public.is_lawyer() OR recipient_user_id = auth.uid())
  WITH CHECK (public.is_lawyer() OR recipient_user_id = auth.uid());

CREATE POLICY notifications_insert_lawyer ON public.notifications FOR INSERT
  WITH CHECK (public.is_lawyer());

CREATE POLICY notification_deliveries_lawyer_only ON public.notification_deliveries FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- ----------------------------------------------------------------------------
-- POLITIQUES RLS — BLOG / ACTUALITÉS
-- ----------------------------------------------------------------------------
CREATE POLICY blog_categories_public_read ON public.blog_categories FOR SELECT USING (true);
CREATE POLICY blog_categories_lawyer_write ON public.blog_categories FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY blog_tags_public_read ON public.blog_tags FOR SELECT USING (true);
CREATE POLICY blog_tags_lawyer_write ON public.blog_tags FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY blog_posts_public_read ON public.blog_posts FOR SELECT
  USING (status = 'published' OR public.is_lawyer());
CREATE POLICY blog_posts_lawyer_write ON public.blog_posts FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

CREATE POLICY blog_post_tags_public_read ON public.blog_post_tags FOR SELECT USING (true);
CREATE POLICY blog_post_tags_lawyer_write ON public.blog_post_tags FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- ----------------------------------------------------------------------------
-- POLITIQUES RLS — AUDIT & PARAMÈTRES SYSTÈME
-- ----------------------------------------------------------------------------
CREATE POLICY audit_logs_lawyer_select ON public.audit_logs FOR SELECT
  USING (public.is_lawyer());
CREATE POLICY audit_logs_insert_authenticated ON public.audit_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY system_settings_lawyer_only ON public.system_settings FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- ----------------------------------------------------------------------------
-- STORAGE BUCKETS PRIVÉS
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('case-documents', 'case-documents', false, 26214400, ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'image/jpeg',
    'image/png',
    'image/webp',
    'text/plain'
  ]),
  ('client-inbox', 'client-inbox', false, 20971520, ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/webp'
  ]),
  ('message-attachments', 'message-attachments', false, 15728640, ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/webp',
    'text/plain'
  ]),
  ('document-templates', 'document-templates', false, 15728640, ARRAY[
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]),
  ('generated-documents', 'generated-documents', false, 26214400, ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ])
ON CONFLICT (id) DO NOTHING;

-- Politiques Storage : accès direct réservé à l'avocat ; les clients passent par
-- des endpoints serveur vérifiés générant des URLs signées temporaires.
CREATE POLICY storage_lawyer_all ON storage.objects FOR ALL
  USING (
    bucket_id IN ('case-documents', 'client-inbox', 'message-attachments', 'document-templates', 'generated-documents')
    AND public.is_lawyer()
  )
  WITH CHECK (
    bucket_id IN ('case-documents', 'client-inbox', 'message-attachments', 'document-templates', 'generated-documents')
    AND public.is_lawyer()
  );

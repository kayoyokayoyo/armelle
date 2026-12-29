-- ============================================================================
-- KMA JURIDIQUE — Migration 0001 : Schéma initial complet
-- Professionnel : Me KABILA MUTEKE ARMEL — AVOCAT (Barreau du Lualaba)
-- Périmètre : Espaces privés AVOCAT et CLIENT uniquement
-- Exclusions : Aucun module financier, aucune réservation publique automatique,
--              aucun rôle supplémentaire (secrétaire/assistant/collaborateur).
-- Dates stockées en UTC (timestamptz). Mots de passe gérés par auth.users.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------------------
CREATE TYPE app_role AS ENUM ('AVOCAT', 'CLIENT');
CREATE TYPE account_status AS ENUM ('active', 'invited', 'suspended', 'revoked');
CREATE TYPE client_type AS ENUM ('individual', 'company');
CREATE TYPE invitation_status AS ENUM ('pending', 'accepted', 'expired', 'revoked');

CREATE TYPE case_status AS ENUM (
  'draft',
  'open',
  'in_progress',
  'awaiting_client',
  'awaiting_third_party',
  'on_hold',
  'closed',
  'archived'
);

CREATE TYPE case_priority AS ENUM ('low', 'normal', 'high', 'urgent');

CREATE TYPE document_visibility AS ENUM ('private', 'shared');
CREATE TYPE document_review_status AS ENUM (
  'pending_review',
  'accepted',
  'classified',
  'replacement_requested',
  'rejected'
);
CREATE TYPE document_source AS ENUM ('lawyer_upload', 'client_submission', 'generated');

CREATE TYPE generation_status AS ENUM ('draft', 'under_review', 'validated', 'exported', 'archived');

CREATE TYPE consultation_status AS ENUM (
  'new',
  'under_review',
  'needs_clarification',
  'accepted',
  'fees_communicated',
  'scheduled',
  'declined',
  'closed'
);

CREATE TYPE consultation_mode AS ENUM ('in_person', 'phone', 'whatsapp', 'email', 'tbd');

CREATE TYPE calendar_event_type AS ENUM (
  'hearing',
  'consultation',
  'appointment',
  'deadline',
  'reminder',
  'other'
);

CREATE TYPE calendar_event_status AS ENUM (
  'scheduled',
  'confirmed',
  'rescheduled',
  'cancelled',
  'completed'
);

CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'completed', 'cancelled');

CREATE TYPE message_delivery_status AS ENUM ('sent', 'delivered', 'read');
CREATE TYPE notification_channel AS ENUM ('in_app', 'email');
CREATE TYPE notification_delivery_status AS ENUM ('pending', 'sent', 'failed', 'skipped');

CREATE TYPE blog_post_status AS ENUM ('draft', 'scheduled', 'published', 'unpublished', 'archived');

-- ----------------------------------------------------------------------------
-- FONCTION UTILITAIRE updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. IDENTITÉ & ACCÈS
-- ----------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  phone text,
  professional_title text,
  bar_association text,
  location_label text,
  timezone text NOT NULL DEFAULT 'Africa/Lubumbashi',
  avatar_url text,
  account_status account_status NOT NULL DEFAULT 'active',
  notification_preferences jsonb NOT NULL DEFAULT '{"email_messages": true, "email_documents": true, "email_appointments": true, "email_deadlines": true}'::jsonb,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.user_roles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  assigned_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  assigned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  client_code text NOT NULL UNIQUE,
  client_type client_type NOT NULL DEFAULT 'individual',
  display_name text NOT NULL,
  first_name text,
  last_name text,
  company_name text,
  registration_ref text,
  email text,
  phone text,
  whatsapp text,
  address text,
  city text DEFAULT 'Kolwezi',
  province text DEFAULT 'Lualaba',
  country text DEFAULT 'République démocratique du Congo',
  internal_notes text,
  portal_status account_status,
  is_archived boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT clients_name_check CHECK (char_length(trim(display_name)) >= 2)
);

CREATE TABLE public.client_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  role_title text,
  email text,
  phone text,
  is_primary boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.client_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  email text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  status invitation_status NOT NULL DEFAULT 'pending',
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  revoked_at timestamptz,
  revoked_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  last_sent_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  send_count integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 2. RÉFÉRENTIELS, WORKFLOWS & DOSSIERS
-- ----------------------------------------------------------------------------
CREATE TABLE public.legal_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  code text NOT NULL UNIQUE,
  name text NOT NULL UNIQUE,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.legal_case_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL UNIQUE,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.workflow_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_type_id uuid REFERENCES public.legal_case_types(id) ON DELETE SET NULL,
  name text NOT NULL UNIQUE,
  description text,
  is_default boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.workflow_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_template_id uuid NOT NULL REFERENCES public.workflow_templates(id) ON DELETE CASCADE,
  code text NOT NULL,
  label text NOT NULL,
  description text,
  client_visible_label text,
  sort_order integer NOT NULL DEFAULT 0,
  is_terminal boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (workflow_template_id, code)
);

CREATE TABLE public.legal_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  domain_id uuid REFERENCES public.legal_domains(id) ON DELETE SET NULL,
  case_type_id uuid REFERENCES public.legal_case_types(id) ON DELETE SET NULL,
  workflow_template_id uuid REFERENCES public.workflow_templates(id) ON DELETE SET NULL,
  current_step_id uuid REFERENCES public.workflow_steps(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  client_summary text,
  jurisdiction text,
  role_number text,
  status case_status NOT NULL DEFAULT 'open',
  priority case_priority NOT NULL DEFAULT 'normal',
  opened_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  next_action text,
  next_action_due_at timestamptz,
  important_dates jsonb NOT NULL DEFAULT '[]'::jsonb,
  closed_at timestamptz,
  closure_reason text,
  archived_at timestamptz,
  reopened_at timestamptz,
  reopen_reason text,
  is_visible_to_client boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.case_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.legal_cases(id) ON DELETE CASCADE,
  from_status case_status,
  to_status case_status NOT NULL,
  reason text,
  is_published_to_client boolean NOT NULL DEFAULT false,
  changed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  changed_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.case_stage_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.legal_cases(id) ON DELETE CASCADE,
  from_step_id uuid REFERENCES public.workflow_steps(id) ON DELETE SET NULL,
  to_step_id uuid NOT NULL REFERENCES public.workflow_steps(id) ON DELETE RESTRICT,
  note text,
  is_published_to_client boolean NOT NULL DEFAULT false,
  changed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  changed_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.case_parties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.legal_cases(id) ON DELETE CASCADE,
  party_role text NOT NULL,
  full_name text NOT NULL,
  organization text,
  contact_info text,
  notes text,
  is_visible_to_client boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.case_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.legal_cases(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  event_type text NOT NULL DEFAULT 'update',
  event_date timestamptz NOT NULL DEFAULT timezone('utc', now()),
  is_visible_to_client boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.case_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.legal_cases(id) ON DELETE CASCADE,
  title text,
  content text NOT NULL,
  is_internal boolean NOT NULL DEFAULT true,
  is_pinned boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 3. TÂCHES & ÉCHÉANCES
-- ----------------------------------------------------------------------------
CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid REFERENCES public.legal_cases(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  priority case_priority NOT NULL DEFAULT 'normal',
  status task_status NOT NULL DEFAULT 'todo',
  due_at timestamptz,
  is_legal_deadline boolean NOT NULL DEFAULT false,
  deadline_validated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  deadline_validated_at timestamptz,
  completed_at timestamptz,
  closure_note text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 4. GESTION DOCUMENTAIRE & GÉNÉRATION AUTOMATIQUE
-- ----------------------------------------------------------------------------
CREATE TABLE public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid REFERENCES public.legal_cases(id) ON DELETE SET NULL,
  client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'piece_generale',
  source document_source NOT NULL DEFAULT 'lawyer_upload',
  visibility document_visibility NOT NULL DEFAULT 'private',
  review_status document_review_status NOT NULL DEFAULT 'accepted',
  current_version_number integer NOT NULL DEFAULT 1,
  is_archived boolean NOT NULL DEFAULT false,
  tags text[] NOT NULL DEFAULT '{}'::text[],
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.document_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  version_number integer NOT NULL,
  bucket_name text NOT NULL,
  storage_path text NOT NULL,
  original_filename text NOT NULL,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0),
  checksum_sha256 text,
  change_note text,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (document_id, version_number)
);

CREATE TABLE public.document_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  version_id uuid REFERENCES public.document_versions(id) ON DELETE SET NULL,
  status document_review_status NOT NULL,
  lawyer_comment text,
  client_feedback text,
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.document_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  can_download boolean NOT NULL DEFAULT true,
  shared_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  shared_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  expires_at timestamptz,
  revoked_at timestamptz,
  revoked_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  UNIQUE (document_id, client_id)
);

CREATE TABLE public.document_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'general',
  description text,
  bucket_name text NOT NULL DEFAULT 'document-templates',
  storage_path text,
  original_filename text,
  variables_schema jsonb NOT NULL DEFAULT '[]'::jsonb,
  content_template text,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.document_generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid REFERENCES public.document_templates(id) ON DELETE SET NULL,
  case_id uuid REFERENCES public.legal_cases(id) ON DELETE SET NULL,
  client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  title text NOT NULL,
  input_values jsonb NOT NULL DEFAULT '{}'::jsonb,
  rendered_content text,
  status generation_status NOT NULL DEFAULT 'draft',
  docx_bucket text,
  docx_path text,
  pdf_bucket text,
  pdf_path text,
  validated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  validated_at timestamptz,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 5. CONSULTATIONS & AGENDA PRIVÉ
-- ----------------------------------------------------------------------------
CREATE TABLE public.consultation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id text NOT NULL UNIQUE,
  client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  case_id uuid REFERENCES public.legal_cases(id) ON DELETE SET NULL,
  requester_name text NOT NULL,
  requester_email text NOT NULL,
  requester_phone text,
  domain_label text NOT NULL,
  request_type text NOT NULL,
  situation_summary text NOT NULL,
  preferred_mode consultation_mode NOT NULL DEFAULT 'tbd',
  availability_note text,
  status consultation_status NOT NULL DEFAULT 'new',
  fees_note text,
  fees_communicated_at timestamptz,
  agreed_mode consultation_mode,
  agreed_at timestamptz,
  lawyer_response_public text,
  internal_notes text,
  source text NOT NULL DEFAULT 'public_web',
  submitted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid REFERENCES public.legal_cases(id) ON DELETE SET NULL,
  client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  consultation_request_id uuid REFERENCES public.consultation_requests(id) ON DELETE SET NULL,
  event_type calendar_event_type NOT NULL DEFAULT 'appointment',
  status calendar_event_status NOT NULL DEFAULT 'scheduled',
  title text NOT NULL,
  description text,
  location text,
  mode consultation_mode,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  all_day boolean NOT NULL DEFAULT false,
  reminder_minutes_before integer,
  is_visible_to_client boolean NOT NULL DEFAULT false,
  reschedule_requested_by_client boolean NOT NULL DEFAULT false,
  client_request_note text,
  cancellation_reason text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT calendar_events_time_check CHECK (ends_at >= starts_at)
);

-- ----------------------------------------------------------------------------
-- 6. MESSAGERIE & NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  case_id uuid REFERENCES public.legal_cases(id) ON DELETE SET NULL,
  subject text NOT NULL,
  is_archived boolean NOT NULL DEFAULT false,
  is_pinned boolean NOT NULL DEFAULT false,
  is_important boolean NOT NULL DEFAULT false,
  last_message_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_role app_role NOT NULL,
  body text NOT NULL,
  is_auto_ack boolean NOT NULL DEFAULT false,
  delivery_status message_delivery_status NOT NULL DEFAULT 'sent',
  sent_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  delivered_at timestamptz,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.message_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  bucket_name text NOT NULL DEFAULT 'message-attachments',
  storage_path text NOT NULL,
  original_filename text NOT NULL,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  title text NOT NULL,
  body_safe text NOT NULL,
  link_path text,
  entity_type text,
  entity_id uuid,
  idempotency_key text UNIQUE,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.notification_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  channel notification_channel NOT NULL,
  status notification_delivery_status NOT NULL DEFAULT 'pending',
  provider text,
  provider_message_id text,
  error_message text,
  attempts integer NOT NULL DEFAULT 0,
  last_attempt_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 7. BLOG / ACTUALITÉS (alimente le site public /actualites)
-- ----------------------------------------------------------------------------
CREATE TABLE public.blog_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL UNIQUE,
  description text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.blog_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text NOT NULL,
  content_blocks jsonb NOT NULL DEFAULT '[]'::jsonb,
  category_id uuid REFERENCES public.blog_categories(id) ON DELETE SET NULL,
  cover_image_url text,
  cover_image_alt text,
  reading_time_minutes integer NOT NULL DEFAULT 4,
  author_name text NOT NULL DEFAULT 'Me KABILA MUTEKE ARMEL',
  author_role text NOT NULL DEFAULT 'Avocat — Barreau du Lualaba',
  status blog_post_status NOT NULL DEFAULT 'draft',
  seo_title text,
  seo_description text,
  scheduled_at timestamptz,
  published_at timestamptz,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.blog_post_tags (
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.blog_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

-- ----------------------------------------------------------------------------
-- 8. SÉCURITÉ, AUDIT & PARAMÈTRES SYSTÈME
-- ----------------------------------------------------------------------------
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_role app_role,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  summary text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.system_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  description text,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX idx_clients_user_id ON public.clients(user_id);
CREATE INDEX idx_clients_display_name ON public.clients(display_name);
CREATE INDEX idx_client_invitations_client_id ON public.client_invitations(client_id);
CREATE INDEX idx_legal_cases_client_id ON public.legal_cases(client_id);
CREATE INDEX idx_legal_cases_status ON public.legal_cases(status);
CREATE INDEX idx_legal_cases_updated_at ON public.legal_cases(updated_at DESC);
CREATE INDEX idx_case_events_case_id ON public.case_events(case_id, event_date DESC);
CREATE INDEX idx_case_notes_case_id ON public.case_notes(case_id, created_at DESC);
CREATE INDEX idx_tasks_due_at ON public.tasks(due_at) WHERE status IN ('todo', 'in_progress');
CREATE INDEX idx_tasks_case_id ON public.tasks(case_id);
CREATE INDEX idx_documents_case_id ON public.documents(case_id);
CREATE INDEX idx_documents_client_id ON public.documents(client_id);
CREATE INDEX idx_documents_review_status ON public.documents(review_status);
CREATE INDEX idx_document_shares_client_id ON public.document_shares(client_id) WHERE revoked_at IS NULL;
CREATE INDEX idx_consultations_status ON public.consultation_requests(status, created_at DESC);
CREATE INDEX idx_calendar_events_starts_at ON public.calendar_events(starts_at);
CREATE INDEX idx_calendar_events_client_id ON public.calendar_events(client_id);
CREATE INDEX idx_conversations_client_id ON public.conversations(client_id, last_message_at DESC);
CREATE INDEX idx_conversations_case_id ON public.conversations(case_id);
CREATE INDEX idx_messages_conversation_id ON public.messages(conversation_id, sent_at ASC);
CREATE INDEX idx_notifications_recipient ON public.notifications(recipient_user_id, is_read, created_at DESC);
CREATE INDEX idx_blog_posts_status_published ON public.blog_posts(status, published_at DESC);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);

-- ----------------------------------------------------------------------------
-- TRIGGERS updated_at
-- ----------------------------------------------------------------------------
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_clients_updated_at BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_client_contacts_updated_at BEFORE UPDATE ON public.client_contacts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_client_invitations_updated_at BEFORE UPDATE ON public.client_invitations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_workflow_templates_updated_at BEFORE UPDATE ON public.workflow_templates FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_legal_cases_updated_at BEFORE UPDATE ON public.legal_cases FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_case_parties_updated_at BEFORE UPDATE ON public.case_parties FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_case_events_updated_at BEFORE UPDATE ON public.case_events FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_case_notes_updated_at BEFORE UPDATE ON public.case_notes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_tasks_updated_at BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_documents_updated_at BEFORE UPDATE ON public.documents FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_document_templates_updated_at BEFORE UPDATE ON public.document_templates FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_document_generations_updated_at BEFORE UPDATE ON public.document_generations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_consultations_updated_at BEFORE UPDATE ON public.consultation_requests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_calendar_events_updated_at BEFORE UPDATE ON public.calendar_events FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_conversations_updated_at BEFORE UPDATE ON public.conversations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_system_settings_updated_at BEFORE UPDATE ON public.system_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

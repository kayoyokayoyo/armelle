-- ============================================================================
-- KMA JURIDIQUE â€” Migration 0001 : SchÃ©ma initial complet
-- Professionnel : Me KABILA MUTEKE ARMEL â€” AVOCAT (Barreau du Lualaba)
-- PÃ©rimÃ¨tre : Espaces privÃ©s AVOCAT et CLIENT uniquement
-- Exclusions : Aucun module financier, aucune rÃ©servation publique automatique,
--              aucun rÃ´le supplÃ©mentaire (secrÃ©taire/assistant/collaborateur).
-- Dates stockÃ©es en UTC (timestamptz). Mots de passe gÃ©rÃ©s par auth.users.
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
-- 1. IDENTITÃ‰ & ACCÃˆS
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
  country text DEFAULT 'RÃ©publique dÃ©mocratique du Congo',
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
-- 2. RÃ‰FÃ‰RENTIELS, WORKFLOWS & DOSSIERS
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
-- 3. TÃ‚CHES & Ã‰CHÃ‰ANCES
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
-- 4. GESTION DOCUMENTAIRE & GÃ‰NÃ‰RATION AUTOMATIQUE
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
-- 5. CONSULTATIONS & AGENDA PRIVÃ‰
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
-- 7. BLOG / ACTUALITÃ‰S (alimente le site public /actualites)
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
  author_role text NOT NULL DEFAULT 'Avocat â€” Barreau du Lualaba',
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
-- 8. SÃ‰CURITÃ‰, AUDIT & PARAMÃˆTRES SYSTÃˆME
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
-- ============================================================================
-- KMA JURIDIQUE â€” Migration 0002 : SÃ©curitÃ© Row Level Security (RLS) & Storage
-- ConfidentialitÃ© absolue : aucun accÃ¨s croisÃ© entre clients, aucune visibilitÃ©
-- des notes internes, des documents non partagÃ©s ni des paramÃ¨tres admin.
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
-- POLITIQUES RLS â€” IDENTITÃ‰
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
-- POLITIQUES RLS â€” RÃ‰FÃ‰RENTIELS & WORKFLOWS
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
-- POLITIQUES RLS â€” DOSSIERS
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

-- NOTES INTERNES : STRICTEMENT RÃ‰SERVÃ‰ES Ã€ L'AVOCAT
CREATE POLICY case_notes_lawyer_only ON public.case_notes FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- TÃ‚CHES : STRICTEMENT RÃ‰SERVÃ‰ES Ã€ L'AVOCAT
CREATE POLICY tasks_lawyer_only ON public.tasks FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- ----------------------------------------------------------------------------
-- POLITIQUES RLS â€” DOCUMENTS & GÃ‰NÃ‰RATION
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
-- POLITIQUES RLS â€” CONSULTATIONS & AGENDA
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
-- POLITIQUES RLS â€” MESSAGERIE & NOTIFICATIONS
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
-- POLITIQUES RLS â€” BLOG / ACTUALITÃ‰S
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
-- POLITIQUES RLS â€” AUDIT & PARAMÃˆTRES SYSTÃˆME
-- ----------------------------------------------------------------------------
CREATE POLICY audit_logs_lawyer_select ON public.audit_logs FOR SELECT
  USING (public.is_lawyer());
CREATE POLICY audit_logs_insert_authenticated ON public.audit_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY system_settings_lawyer_only ON public.system_settings FOR ALL
  USING (public.is_lawyer()) WITH CHECK (public.is_lawyer());

-- ----------------------------------------------------------------------------
-- STORAGE BUCKETS PRIVÃ‰S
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

-- Politiques Storage : accÃ¨s direct rÃ©servÃ© Ã  l'avocat ; les clients passent par
-- des endpoints serveur vÃ©rifiÃ©s gÃ©nÃ©rant des URLs signÃ©es temporaires.
CREATE POLICY storage_lawyer_all ON storage.objects FOR ALL
  USING (
    bucket_id IN ('case-documents', 'client-inbox', 'message-attachments', 'document-templates', 'generated-documents')
    AND public.is_lawyer()
  )
  WITH CHECK (
    bucket_id IN ('case-documents', 'client-inbox', 'message-attachments', 'document-templates', 'generated-documents')
    AND public.is_lawyer()
  );
-- ============================================================================
-- KMA JURIDIQUE â€” Migration 0003 : DonnÃ©es de rÃ©fÃ©rence (Seed non fictif)
-- Contient uniquement les rÃ©fÃ©rentiels mÃ©tier validÃ©s (domaines, types de
-- prestations, workflows par dÃ©faut, catÃ©gories blog et paramÃ¨tres systÃ¨me).
-- Aucun compte de test ni donnÃ©e client fictive n'est insÃ©rÃ© ici.
-- ============================================================================

INSERT INTO public.legal_domains (slug, code, name, description, sort_order) VALUES
  ('droit-penal', '01', 'Droit pÃ©nal', 'Assistance, conseil et dÃ©fense en matiÃ¨re pÃ©nale.', 1),
  ('droit-civil', '02', 'Droit civil', 'Contrats, obligations, responsabilitÃ© civile et patrimoine.', 2),
  ('droit-du-travail', '03', 'Droit du travail', 'Relations individuelles et collectives de travail.', 3),
  ('droit-minier', '04', 'Droit minier', 'Accompagnement rÃ©glementaire et contractuel du secteur minier.', 4),
  ('droit-des-affaires', '05', 'Droit des affaires', 'Vie des sociÃ©tÃ©s, contrats commerciaux et prÃ©vention des litiges.', 5),
  ('droit-de-la-famille', '06', 'Droit de la famille', 'Statut personnel, union, filiation et successions.', 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.legal_case_types (slug, name, description, sort_order) VALUES
  ('contentieux', 'Contentieux', 'ReprÃ©sentation et dÃ©fense devant les juridictions.', 1),
  ('consultation', 'Consultation', 'Analyse juridique ponctuelle ou Ã©crite.', 2),
  ('redaction-juridique', 'RÃ©daction juridique', 'RÃ©daction et revue d''actes, contrats ou courriers.', 3),
  ('assistance-juridique', 'Assistance juridique ou administrative', 'Accompagnement auprÃ¨s des administrations et partenaires.', 4),
  ('negociation', 'NÃ©gociation', 'Assistance dans les pourparlers et sÃ©curisation d''accords.', 5),
  ('reglement-amiable', 'RÃ¨glement amiable', 'MÃ©diation, conciliation et rÃ©solution hors contentieux.', 6)
ON CONFLICT (slug) DO NOTHING;

-- Workflows par dÃ©faut
INSERT INTO public.workflow_templates (case_type_id, name, description, is_default)
SELECT id, 'Workflow Contentieux', 'Ã‰tapes standard d''un dossier contentieux.', true
FROM public.legal_case_types WHERE slug = 'contentieux'
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.workflow_templates (case_type_id, name, description, is_default)
SELECT id, 'Workflow Consultation & Conseil', 'Ã‰tapes standard d''une consultation juridique.', true
FROM public.legal_case_types WHERE slug = 'consultation'
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.workflow_templates (case_type_id, name, description, is_default)
SELECT id, 'Workflow RÃ©daction & Assistance', 'Ã‰tapes standard pour la rÃ©daction d''actes ou l''assistance.', true
FROM public.legal_case_types WHERE slug = 'redaction-juridique'
ON CONFLICT (name) DO NOTHING;

-- Ã‰tapes Workflow Contentieux
INSERT INTO public.workflow_steps (workflow_template_id, code, label, client_visible_label, sort_order, is_terminal)
SELECT wt.id, v.code, v.label, v.client_label, v.sort_order, v.is_terminal
FROM public.workflow_templates wt
CROSS JOIN (VALUES
  ('intake', 'RÃ©ception et Ã©tude initiale', 'Dossier en cours d''Ã©tude initiale', 1, false),
  ('pieces', 'Collecte et vÃ©rification des piÃ¨ces', 'Collecte des piÃ¨ces justificatives', 2, false),
  ('preparation', 'PrÃ©paration des actes et conclusions', 'PrÃ©paration juridique en cours', 3, false),
  ('filing', 'DÃ©pÃ´t / Saisine de la juridiction', 'ProcÃ©dure introduite', 4, false),
  ('hearing', 'Audiences et dÃ©bats', 'Phase d''audience', 5, false),
  ('deliberation', 'Mise en dÃ©libÃ©rÃ© / Attente dÃ©cision', 'DÃ©cision en attente', 6, false),
  ('execution', 'ExÃ©cution / Voies de recours', 'Suivi post-dÃ©cision', 7, false),
  ('closed', 'ClÃ´ture du dossier', 'Dossier clÃ´turÃ©', 8, true)
) AS v(code, label, client_label, sort_order, is_terminal)
WHERE wt.name = 'Workflow Contentieux'
ON CONFLICT (workflow_template_id, code) DO NOTHING;

-- Ã‰tapes Workflow Consultation & Conseil
INSERT INTO public.workflow_steps (workflow_template_id, code, label, client_visible_label, sort_order, is_terminal)
SELECT wt.id, v.code, v.label, v.client_label, v.sort_order, v.is_terminal
FROM public.workflow_templates wt
CROSS JOIN (VALUES
  ('review', 'Examen prÃ©alable de la demande', 'Demande en cours d''examen', 1, false),
  ('clarification', 'Demande de prÃ©cisions / piÃ¨ces', 'PrÃ©cisions attendues', 2, false),
  ('analysis', 'Analyse juridique', 'Analyse en cours', 3, false),
  ('delivery', 'Restitution de l''avis', 'Avis communiquÃ©', 4, false),
  ('closed', 'Consultation clÃ´turÃ©e', 'Consultation clÃ´turÃ©e', 5, true)
) AS v(code, label, client_label, sort_order, is_terminal)
WHERE wt.name = 'Workflow Consultation & Conseil'
ON CONFLICT (workflow_template_id, code) DO NOTHING;

-- Ã‰tapes Workflow RÃ©daction & Assistance
INSERT INTO public.workflow_steps (workflow_template_id, code, label, client_visible_label, sort_order, is_terminal)
SELECT wt.id, v.code, v.label, v.client_label, v.sort_order, v.is_terminal
FROM public.workflow_templates wt
CROSS JOIN (VALUES
  ('scoping', 'Cadrage du besoin', 'Cadrage initial', 1, false),
  ('drafting', 'RÃ©daction du projet', 'RÃ©daction en cours', 2, false),
  ('validation', 'Relecture et validation', 'Relecture et finalisation', 3, false),
  ('delivered', 'Remise du document final', 'Document final remis', 4, false),
  ('closed', 'Mission clÃ´turÃ©e', 'Mission clÃ´turÃ©e', 5, true)
) AS v(code, label, client_label, sort_order, is_terminal)
WHERE wt.name = 'Workflow RÃ©daction & Assistance'
ON CONFLICT (workflow_template_id, code) DO NOTHING;

-- CatÃ©gories blog
INSERT INTO public.blog_categories (slug, name, description) VALUES
  ('droit-penal', 'Droit pÃ©nal', 'Publications relatives au droit pÃ©nal.'),
  ('droit-civil', 'Droit civil', 'Publications relatives au droit civil.'),
  ('droit-du-travail', 'Droit du travail', 'Publications relatives au droit du travail.'),
  ('droit-minier', 'Droit minier', 'Publications relatives au droit minier.'),
  ('droit-des-affaires', 'Droit des affaires', 'Publications relatives au droit des affaires.'),
  ('droit-de-la-famille', 'Droit de la famille', 'Publications relatives au droit de la famille.'),
  ('actualites-cabinet', 'Vie du cabinet', 'Notes institutionnelles et annonces du cabinet.')
ON CONFLICT (slug) DO NOTHING;

-- ParamÃ¨tres systÃ¨me par dÃ©faut
INSERT INTO public.system_settings (key, value, description) VALUES
  ('cabinet_identity', '{
    "displayName": "KABILA MUTEKE ARMEL â€” AVOCAT",
    "leadLawyer": "Me KABILA MUTEKE ARMEL",
    "barAssociation": "Barreau du Lualaba",
    "locationLabel": "Kolwezi, Lualaba â€” RDC",
    "email": "kabilaarmel@gmail.com",
    "timezone": "Africa/Lubumbashi"
  }'::jsonb, 'IdentitÃ© institutionnelle officielle du cabinet.'),
  ('messaging_auto_ack', '{
    "enabled": true,
    "message": "AccusÃ© de rÃ©ception automatique : votre message a bien Ã©tÃ© enregistrÃ© sur la messagerie sÃ©curisÃ©e de Me KABILA MUTEKE ARMEL. Il sera examinÃ© dÃ¨s que possible, sans garantie de rÃ©ponse immÃ©diate."
  }'::jsonb, 'AccusÃ© de rÃ©ception automatique de la messagerie 24h/24.'),
  ('document_policy', '{
    "maxUploadBytes": 20971520,
    "allowedExtensions": [".pdf", ".docx", ".doc", ".jpg", ".jpeg", ".png", ".webp", ".txt"],
    "signedUrlTtlSeconds": 300,
    "antivirusProvider": "unconfigured"
  }'::jsonb, 'Politique de sÃ©curitÃ© et de conservation documentaire.')
ON CONFLICT (key) DO NOTHING;

-- Stockage public des images de couverture des actualités.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'blog-covers',
  'blog-covers',
  true,
  8388608,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

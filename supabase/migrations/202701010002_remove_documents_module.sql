-- ============================================================================
-- KMA LÉGAL — Migration : Suppression complète du module Documents & Modèles
-- Retire tables, ENUMs, fonction helper, buckets Storage, paramètres,
-- notifications liées et préférence email_documents.
-- Conserve audit_logs pour traçabilité et conserve le bucket message-attachments.
-- ============================================================================

-- 1. Stockage : vider puis supprimer les buckets documentaires et modèles
-- Supabase interdit les DELETE directs sur storage.objects. Les objets sont
-- supprimés via l'API Storage SQL, puis les buckets peuvent être retirés.
DO $$
DECLARE
  bucket_name text;
  object_name text;
BEGIN
  FOREACH bucket_name IN ARRAY ARRAY[
    'case-documents',
    'client-inbox',
    'document-templates',
    'generated-documents'
  ]
  LOOP
    IF to_regprocedure('storage.delete_bucket(text)') IS NOT NULL THEN
      PERFORM storage.delete_bucket(bucket_name);
    ELSE
      IF to_regprocedure('storage.delete_object(text,text)') IS NOT NULL THEN
        FOR object_name IN
          SELECT o.name
          FROM storage.objects o
          WHERE o.bucket_id = bucket_name
        LOOP
          PERFORM storage.delete_object(bucket_name, object_name);
        END LOOP;
      ELSIF to_regprocedure('storage.empty_bucket(text)') IS NOT NULL THEN
        PERFORM storage.empty_bucket(bucket_name);
      END IF;

      DELETE FROM storage.buckets WHERE id = bucket_name;
    END IF;
  END LOOP;
END
$$;

-- Mettre à jour la politique Storage avocat pour ne couvrir que message-attachments
DROP POLICY IF EXISTS storage_lawyer_all ON storage.objects;
CREATE POLICY storage_lawyer_all ON storage.objects FOR ALL
  USING (
    bucket_id = 'message-attachments'
    AND public.is_lawyer()
  )
  WITH CHECK (
    bucket_id = 'message-attachments'
    AND public.is_lawyer()
  );

-- 2. Tables (CASCADE retire automatiquement index, politiques RLS et triggers)
DROP TABLE IF EXISTS public.document_shares CASCADE;
DROP TABLE IF EXISTS public.document_reviews CASCADE;
DROP TABLE IF EXISTS public.document_versions CASCADE;
DROP TABLE IF EXISTS public.documents CASCADE;
DROP TABLE IF EXISTS public.document_generations CASCADE;
DROP TABLE IF EXISTS public.document_templates CASCADE;

-- 3. Fonction helper désormais obsolète
DROP FUNCTION IF EXISTS public.can_client_access_document(uuid);

-- 4. Types ENUM associés
DROP TYPE IF EXISTS public.document_visibility;
DROP TYPE IF EXISTS public.document_review_status;
DROP TYPE IF EXISTS public.document_source;
DROP TYPE IF EXISTS public.generation_status;

-- 5. Nettoyage des données résiduelles
DELETE FROM public.notifications
WHERE entity_type IN ('document', 'document_generation')
   OR kind IN ('document_review', 'document_shared');

DELETE FROM public.system_settings
WHERE key = 'document_policy';

UPDATE public.profiles
SET notification_preferences = notification_preferences - 'email_documents'
WHERE notification_preferences ? 'email_documents';

ALTER TABLE public.profiles
  ALTER COLUMN notification_preferences
  SET DEFAULT '{"email_messages": true, "email_appointments": true, "email_deadlines": true}'::jsonb;

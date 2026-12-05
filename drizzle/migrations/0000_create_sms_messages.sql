CREATE TABLE public.sms_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL,
  recipient_name text NOT NULL,
  recipient_phone text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  provider_request_id text,
  provider_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.sms_messages TO authenticated;
GRANT ALL ON public.sms_messages TO service_role;
ALTER TABLE public.sms_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own select" ON public.sms_messages FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own insert" ON public.sms_messages FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
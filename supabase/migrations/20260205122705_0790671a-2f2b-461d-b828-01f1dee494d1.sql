-- Add RLS policy to allow users to update their own role (buyer to seller only)
CREATE POLICY "Users can request seller role"
ON public.user_roles
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id AND role IN ('buyer', 'seller'));

-- Add tracking_number column to orders table for shipment tracking
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS tracking_number TEXT;

-- Add shipped_at and delivered_at timestamps for tracking
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipped_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMP WITH TIME ZONE;
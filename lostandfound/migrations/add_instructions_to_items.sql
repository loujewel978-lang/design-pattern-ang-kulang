-- Add instructions column to items table to store admin instructions
ALTER TABLE items ADD COLUMN instructions TEXT NULL AFTER claimed_at;

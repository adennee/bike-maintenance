-- Remove name from wheelsets, add serial_number and wheel_type
ALTER TABLE wheelsets DROP COLUMN name;
ALTER TABLE wheelsets ADD COLUMN serial_number text;
ALTER TABLE wheelsets ADD COLUMN wheel_type text;

-- Change maintenance_type from text to text array
ALTER TABLE maintenance_logs
  ALTER COLUMN maintenance_type TYPE text[]
  USING ARRAY[maintenance_type];

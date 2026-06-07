-- Storage bucket for expense receipt images.
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', true)
on conflict (id) do nothing;

-- Authenticated users can upload receipts.
create policy "Authenticated can upload receipts"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts');

-- Receipts are readable (bucket is public; this also allows listing).
create policy "Receipts are readable"
  on storage.objects for select
  using (bucket_id = 'receipts');

-- Uploaders can remove their own receipts.
create policy "Owners can delete their receipts"
  on storage.objects for delete to authenticated
  using (bucket_id = 'receipts' and owner = auth.uid());

-- NOTE: For stricter access, scope SELECT/INSERT to trip membership using the
-- object path (e.g. first folder = trip id) and a join to trip_members.

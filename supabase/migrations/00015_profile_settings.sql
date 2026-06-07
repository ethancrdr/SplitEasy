-- User profile preferences: default currency and email notification opt-in.
alter table profiles
  add column if not exists default_currency text not null default 'MXN',
  add column if not exists email_notifications boolean not null default true;

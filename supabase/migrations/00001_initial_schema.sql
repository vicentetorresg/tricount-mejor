-- ============================================================
-- Tricount Mejor - Initial Schema
-- All money amounts are integers in CLP (no decimals)
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  account_status TEXT NOT NULL DEFAULT 'ACTIVE'
    CHECK (account_status IN ('ACTIVE', 'SUSPENDED', 'DELETION_REQUESTED', 'DELETED')),
  terms_accepted_at TIMESTAMPTZ,
  terms_version TEXT,
  push_tokens TEXT[] NOT NULL DEFAULT '{}',
  timezone TEXT NOT NULL DEFAULT 'America/Santiago',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- GROUPS
-- ============================================================
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  description TEXT CHECK (char_length(description) <= 500),
  image_url TEXT,
  currency TEXT NOT NULL DEFAULT 'CLP' CHECK (currency = 'CLP'),
  settlement_mode TEXT NOT NULL CHECK (settlement_mode IN ('MANUAL_TRANSFER', 'CARD_CHARGE')),
  start_date DATE,
  end_date DATE,
  is_closed BOOLEAN NOT NULL DEFAULT FALSE,
  is_invitation_closed BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- GROUP MEMBERS
-- ============================================================
CREATE TABLE group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  temporary_name TEXT,
  role TEXT NOT NULL DEFAULT 'MEMBER'
    CHECK (role IN ('ADMIN', 'MEMBER')),
  status TEXT NOT NULL DEFAULT 'INVITED'
    CHECK (status IN ('INVITED', 'PENDING_REGISTRATION', 'ACTIVE', 'REJECTED', 'REMOVED', 'BLOCKED')),
  joined_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT member_identity CHECK (user_id IS NOT NULL OR temporary_name IS NOT NULL),
  UNIQUE (group_id, user_id)
);

CREATE INDEX idx_group_members_group ON group_members(group_id);
CREATE INDEX idx_group_members_user ON group_members(user_id);

-- ============================================================
-- GROUP INVITATIONS
-- ============================================================
CREATE TABLE group_invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  invited_by UUID NOT NULL REFERENCES profiles(id),
  email TEXT,
  invite_code TEXT UNIQUE,
  invite_link TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'CANCELLED')),
  member_id UUID REFERENCES group_members(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

CREATE INDEX idx_invitations_code ON group_invitations(invite_code);

-- ============================================================
-- BANK ACCOUNTS
-- ============================================================
CREATE TABLE bank_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  holder_name TEXT NOT NULL,
  rut TEXT NOT NULL,
  bank TEXT NOT NULL,
  account_type TEXT NOT NULL,
  account_number TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PAYMENT METHODS (tokenized cards)
-- ============================================================
CREATE TABLE payment_methods (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  provider_token TEXT NOT NULL,
  brand TEXT NOT NULL CHECK (brand IN ('VISA', 'MASTERCARD', 'AMEX', 'OTHER')),
  last_four TEXT NOT NULL CHECK (char_length(last_four) = 4),
  expiry_month SMALLINT,
  expiry_year SMALLINT,
  declared_type TEXT CHECK (declared_type IN ('DEBIT', 'CREDIT', 'PREPAID')),
  status TEXT NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'EXPIRED', 'REMOVED')),
  terms_accepted_at TIMESTAMPTZ NOT NULL,
  terms_version TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payment_methods_user ON payment_methods(user_id);

-- ============================================================
-- EXPENSES
-- ============================================================
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 1 AND 200),
  category TEXT NOT NULL
    CHECK (category IN ('ACCOMMODATION', 'FOOD', 'TRANSPORT', 'SHOPPING', 'ACTIVITIES', 'OTHER')),
  amount BIGINT NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'CLP' CHECK (currency = 'CLP'),
  expense_date TIMESTAMPTZ NOT NULL,
  paid_by UUID NOT NULL REFERENCES profiles(id),
  split_method TEXT NOT NULL
    CHECK (split_method IN ('EQUAL', 'CUSTOM_AMOUNTS', 'PERCENTAGES')),
  receipt_url TEXT,
  notes TEXT CHECK (char_length(notes) <= 500),
  status TEXT NOT NULL DEFAULT 'REGISTERED'
    CHECK (status IN ('DRAFT', 'REGISTERED', 'PENDING_SETTLEMENT', 'INCLUDED_IN_SETTLEMENT',
                      'PARTIALLY_SETTLED', 'SETTLED', 'DISPUTED', 'CANCELLED')),
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_expenses_group ON expenses(group_id);
CREATE INDEX idx_expenses_status ON expenses(group_id, status);

-- ============================================================
-- EXPENSE PARTICIPANTS (who is part of each expense)
-- ============================================================
CREATE TABLE expense_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES group_members(id),
  user_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (expense_id, member_id)
);

-- ============================================================
-- EXPENSE SPLITS (actual amounts per participant)
-- ============================================================
CREATE TABLE expense_splits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES group_members(id),
  user_id UUID REFERENCES profiles(id),
  amount BIGINT NOT NULL CHECK (amount >= 0),
  percentage NUMERIC(5,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (expense_id, member_id)
);

CREATE INDEX idx_splits_expense ON expense_splits(expense_id);

-- ============================================================
-- LEDGER ENTRIES (immutable financial log)
-- ============================================================
CREATE TABLE ledger_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id),
  from_user_id UUID REFERENCES profiles(id),
  to_user_id UUID REFERENCES profiles(id),
  expense_id UUID REFERENCES expenses(id),
  settlement_id UUID, -- FK added after settlements table
  authorization_id UUID, -- FK added after authorizations table
  amount BIGINT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CLP',
  entry_type TEXT NOT NULL CHECK (entry_type IN (
    'EXPENSE_CREATED', 'EXPENSE_SHARE_ASSIGNED', 'EXPENSE_CANCELLED',
    'PLATFORM_FEE_CALCULATED', 'PROCESSING_FEE_CALCULATED',
    'SETTLEMENT_CREATED', 'AUTHORIZATION_CREATED', 'AUTHORIZATION_EXPIRED',
    'PAYMENT_NOT_PAID', 'PAYMENT_RECALCULATED',
    'CARD_CHARGE_PENDING', 'CARD_CHARGE_SUCCEEDED', 'CARD_CHARGE_FAILED',
    'MANUAL_PAYMENT_MARKED', 'MANUAL_PAYMENT_CONFIRMED',
    'REFUND_PENDING', 'REFUND_COMPLETED', 'ADJUSTMENT'
  )),
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ledger_group ON ledger_entries(group_id);
CREATE INDEX idx_ledger_type ON ledger_entries(entry_type);

-- ============================================================
-- SETTLEMENT SCHEDULES
-- ============================================================
CREATE TABLE settlement_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) UNIQUE,
  settlement_frequency_days SMALLINT CHECK (settlement_frequency_days IN (1, 2, 3, 5, 7)),
  execution_time TIME NOT NULL DEFAULT '20:00',
  timezone TEXT NOT NULL DEFAULT 'America/Santiago',
  authorization_window_hours SMALLINT NOT NULL DEFAULT 24 CHECK (authorization_window_hours BETWEEN 1 AND 24),
  next_execution_at TIMESTAMPTZ,
  last_execution_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SETTLEMENTS
-- ============================================================
CREATE TABLE settlements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id),
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT'
    CHECK (status IN ('DRAFT', 'CALCULATED', 'AUTHORIZATION_PENDING', 'PARTIALLY_AUTHORIZED',
                      'AUTHORIZED', 'PARTIALLY_PAID', 'PAID', 'PARTIALLY_NOT_PAID',
                      'NOT_PAID', 'PARTIALLY_FAILED', 'DISPUTED', 'CANCELLED', 'CLOSED')),
  total_base_amount BIGINT NOT NULL DEFAULT 0,
  total_platform_fees BIGINT NOT NULL DEFAULT 0,
  total_processing_fees BIGINT NOT NULL DEFAULT 0,
  total_amount BIGINT NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'CLP',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_settlements_group ON settlements(group_id);

-- ============================================================
-- SETTLEMENT ITEMS (expenses included in a settlement)
-- ============================================================
CREATE TABLE settlement_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  settlement_id UUID NOT NULL REFERENCES settlements(id) ON DELETE CASCADE,
  expense_id UUID NOT NULL REFERENCES expenses(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (settlement_id, expense_id)
);

-- ============================================================
-- PAYMENT OBLIGATIONS (simplified debts)
-- ============================================================
CREATE TABLE payment_obligations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id),
  debtor_user_id UUID NOT NULL REFERENCES profiles(id),
  creditor_user_id UUID NOT NULL REFERENCES profiles(id),
  base_amount BIGINT NOT NULL CHECK (base_amount > 0),
  remaining_amount BIGINT NOT NULL CHECK (remaining_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'CLP',
  status TEXT NOT NULL DEFAULT 'OPEN'
    CHECK (status IN ('OPEN', 'PENDING_AUTHORIZATION', 'AUTHORIZED', 'PAID',
                      'NOT_PAID', 'DISPUTED', 'CANCELLED', 'SUPERSEDED')),
  original_obligation_id UUID REFERENCES payment_obligations(id),
  source_settlement_id UUID REFERENCES settlements(id),
  current_authorization_id UUID, -- FK added after authorizations table
  last_recalculated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_obligations_group ON payment_obligations(group_id);
CREATE INDEX idx_obligations_debtor ON payment_obligations(debtor_user_id, status);

-- ============================================================
-- PAYMENT AUTHORIZATIONS
-- ============================================================
CREATE TABLE payment_authorizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  settlement_id UUID NOT NULL REFERENCES settlements(id),
  payment_obligation_id UUID NOT NULL REFERENCES payment_obligations(id),
  user_id UUID NOT NULL REFERENCES profiles(id),
  payment_method_id UUID REFERENCES payment_methods(id),
  base_amount BIGINT NOT NULL,
  platform_fee_net BIGINT NOT NULL DEFAULT 0,
  platform_fee_vat BIGINT NOT NULL DEFAULT 0,
  platform_fee_gross BIGINT NOT NULL DEFAULT 0,
  processing_fee_net BIGINT NOT NULL DEFAULT 0,
  processing_fee_vat BIGINT NOT NULL DEFAULT 0,
  processing_fee_gross BIGINT NOT NULL DEFAULT 0,
  total_authorized BIGINT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CLP',
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'AUTHORIZED', 'CHARGE_PROCESSING', 'PAID',
                      'NOT_PAID', 'EXPIRED', 'REJECTED', 'DISPUTED', 'CANCELLED', 'CHARGE_FAILED')),
  valid_on_date DATE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  authorized_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  rejection_reason TEXT,
  not_paid_reason TEXT CHECK (not_paid_reason IN (
    'USER_DID_NOT_AUTHORIZE', 'USER_CHOSE_NOT_TO_PAY', 'CHARGE_FAILED', 'AUTHORIZATION_EXPIRED'
  )),
  terms_version TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  supersedes_authorization_id UUID REFERENCES payment_authorizations(id),
  superseded_by_authorization_id UUID REFERENCES payment_authorizations(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_authorizations_user ON payment_authorizations(user_id, status);
CREATE INDEX idx_authorizations_settlement ON payment_authorizations(settlement_id);
CREATE INDEX idx_authorizations_obligation ON payment_authorizations(payment_obligation_id);

-- Add FK now that authorizations table exists
ALTER TABLE payment_obligations
  ADD CONSTRAINT fk_current_authorization
  FOREIGN KEY (current_authorization_id) REFERENCES payment_authorizations(id);

ALTER TABLE ledger_entries
  ADD CONSTRAINT fk_ledger_settlement
  FOREIGN KEY (settlement_id) REFERENCES settlements(id);

ALTER TABLE ledger_entries
  ADD CONSTRAINT fk_ledger_authorization
  FOREIGN KEY (authorization_id) REFERENCES payment_authorizations(id);

-- ============================================================
-- AUTHORIZATION EVENTS
-- ============================================================
CREATE TABLE authorization_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  authorization_id UUID NOT NULL REFERENCES payment_authorizations(id),
  event_type TEXT NOT NULL,
  previous_status TEXT,
  new_status TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_auth_events ON authorization_events(authorization_id);

-- ============================================================
-- PAYMENT ATTEMPTS
-- ============================================================
CREATE TABLE payment_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  authorization_id UUID NOT NULL REFERENCES payment_authorizations(id),
  payment_method_id UUID NOT NULL REFERENCES payment_methods(id),
  amount BIGINT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CLP',
  provider_charge_id TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'PROCESSING', 'SUCCESS', 'FAILED')),
  failure_reason TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MANUAL PAYMENT CONFIRMATIONS
-- ============================================================
CREATE TABLE manual_payment_confirmations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  obligation_id UUID NOT NULL REFERENCES payment_obligations(id),
  debtor_user_id UUID NOT NULL REFERENCES profiles(id),
  creditor_user_id UUID NOT NULL REFERENCES profiles(id),
  amount BIGINT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CLP',
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'MARKED_AS_PAID', 'CONFIRMED', 'REJECTED', 'CANCELLED')),
  marked_at TIMESTAMPTZ,
  confirmed_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- DISPUTES
-- ============================================================
CREATE TABLE disputes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expense_id UUID NOT NULL REFERENCES expenses(id),
  user_id UUID NOT NULL REFERENCES profiles(id),
  reason TEXT NOT NULL CHECK (reason IN (
    'UNRECOGNIZED', 'DID_NOT_PARTICIPATE', 'INCORRECT_AMOUNT',
    'ALREADY_PAID', 'DUPLICATE', 'OTHER'
  )),
  description TEXT CHECK (char_length(description) <= 500),
  status TEXT NOT NULL DEFAULT 'OPEN'
    CHECK (status IN ('OPEN', 'RESOLVED', 'REJECTED')),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- REFUNDS
-- ============================================================
CREATE TABLE refunds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_attempt_id UUID NOT NULL REFERENCES payment_attempts(id),
  amount BIGINT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CLP',
  provider_refund_id TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')),
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  type TEXT NOT NULL CHECK (type IN (
    'PAYMENT_AUTHORIZATION_REQUIRED', 'PAYMENT_AUTHORIZATION_REMINDER',
    'PAYMENT_AUTHORIZATION_EXPIRING', 'PAYMENT_NOT_PAID',
    'PAYMENT_RECALCULATED', 'CARD_CHARGE_SUCCEEDED',
    'CARD_CHARGE_FAILED', 'EXPENSE_DISPUTED'
  )),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  data JSONB,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, read_at);

-- ============================================================
-- PUSH NOTIFICATION DELIVERIES
-- ============================================================
CREATE TABLE push_notification_deliveries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  notification_id UUID NOT NULL REFERENCES notifications(id),
  push_token TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
  provider_id TEXT,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- AUDIT LOGS
-- ============================================================
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);

-- ============================================================
-- TERMS ACCEPTANCES
-- ============================================================
CREATE TABLE terms_acceptances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  terms_version TEXT NOT NULL,
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address INET,
  UNIQUE (user_id, terms_version)
);

-- ============================================================
-- TRIGGER: auto-create profile on signup
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- TRIGGER: updated_at auto-update
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON groups FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON group_members FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON bank_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON payment_methods FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON expenses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON settlement_schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON settlements FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON payment_obligations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON payment_authorizations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON payment_attempts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON manual_payment_confirmations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON disputes FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON refunds FOR EACH ROW EXECUTE FUNCTION update_updated_at();

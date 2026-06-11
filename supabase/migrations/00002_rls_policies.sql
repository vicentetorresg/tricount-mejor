-- ============================================================
-- Row Level Security Policies
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlement_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlement_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_obligations ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_authorizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE authorization_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE manual_payment_confirmations ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_notification_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE terms_acceptances ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- Helper: check if user is member of group
-- ============================================================
CREATE OR REPLACE FUNCTION is_group_member(p_group_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM group_members
    WHERE group_id = p_group_id
      AND user_id = p_user_id
      AND status IN ('ACTIVE', 'INVITED')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_group_admin(p_group_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM group_members
    WHERE group_id = p_group_id
      AND user_id = p_user_id
      AND role = 'ADMIN'
      AND status = 'ACTIVE'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- PROFILES
-- ============================================================
CREATE POLICY profiles_select ON profiles
  FOR SELECT USING (TRUE); -- profiles are public within the app

CREATE POLICY profiles_update ON profiles
  FOR UPDATE USING (id = auth.uid());

-- ============================================================
-- GROUPS
-- ============================================================
CREATE POLICY groups_select ON groups
  FOR SELECT USING (is_group_member(id, auth.uid()));

CREATE POLICY groups_insert ON groups
  FOR INSERT WITH CHECK (created_by = auth.uid());

CREATE POLICY groups_update ON groups
  FOR UPDATE USING (is_group_admin(id, auth.uid()));

-- ============================================================
-- GROUP MEMBERS
-- ============================================================
CREATE POLICY members_select ON group_members
  FOR SELECT USING (is_group_member(group_id, auth.uid()));

CREATE POLICY members_insert ON group_members
  FOR INSERT WITH CHECK (is_group_admin(group_id, auth.uid()));

CREATE POLICY members_update ON group_members
  FOR UPDATE USING (
    is_group_admin(group_id, auth.uid())
    OR user_id = auth.uid()
  );

-- ============================================================
-- GROUP INVITATIONS
-- ============================================================
CREATE POLICY invitations_select ON group_invitations
  FOR SELECT USING (
    is_group_member(group_id, auth.uid())
    OR email = (SELECT email FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY invitations_insert ON group_invitations
  FOR INSERT WITH CHECK (is_group_admin(group_id, auth.uid()));

CREATE POLICY invitations_update ON group_invitations
  FOR UPDATE USING (
    is_group_admin(group_id, auth.uid())
    OR email = (SELECT email FROM profiles WHERE id = auth.uid())
  );

-- ============================================================
-- BANK ACCOUNTS
-- ============================================================
CREATE POLICY bank_select ON bank_accounts
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY bank_insert ON bank_accounts
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY bank_update ON bank_accounts
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY bank_delete ON bank_accounts
  FOR DELETE USING (user_id = auth.uid());

-- Members can see bank accounts of group creditors (for transfers)
CREATE POLICY bank_select_creditors ON bank_accounts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM payment_obligations po
      JOIN group_members gm ON gm.group_id = po.group_id AND gm.user_id = auth.uid()
      WHERE po.creditor_user_id = bank_accounts.user_id
        AND po.debtor_user_id = auth.uid()
        AND po.status IN ('OPEN', 'PENDING_AUTHORIZATION')
    )
  );

-- ============================================================
-- PAYMENT METHODS
-- ============================================================
CREATE POLICY pm_select ON payment_methods
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY pm_insert ON payment_methods
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY pm_update ON payment_methods
  FOR UPDATE USING (user_id = auth.uid());

-- ============================================================
-- EXPENSES
-- ============================================================
CREATE POLICY expenses_select ON expenses
  FOR SELECT USING (is_group_member(group_id, auth.uid()));

CREATE POLICY expenses_insert ON expenses
  FOR INSERT WITH CHECK (
    is_group_member(group_id, auth.uid())
    AND created_by = auth.uid()
  );

CREATE POLICY expenses_update ON expenses
  FOR UPDATE USING (
    is_group_member(group_id, auth.uid())
    AND (created_by = auth.uid() OR is_group_admin(group_id, auth.uid()))
    AND status NOT IN ('SETTLED', 'INCLUDED_IN_SETTLEMENT')
  );

-- ============================================================
-- EXPENSE PARTICIPANTS & SPLITS
-- ============================================================
CREATE POLICY ep_select ON expense_participants
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM expenses e WHERE e.id = expense_id AND is_group_member(e.group_id, auth.uid()))
  );

CREATE POLICY ep_insert ON expense_participants
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM expenses e WHERE e.id = expense_id AND is_group_member(e.group_id, auth.uid()))
  );

CREATE POLICY splits_select ON expense_splits
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM expenses e WHERE e.id = expense_id AND is_group_member(e.group_id, auth.uid()))
  );

CREATE POLICY splits_insert ON expense_splits
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM expenses e WHERE e.id = expense_id AND is_group_member(e.group_id, auth.uid()))
  );

-- ============================================================
-- LEDGER (read-only for members)
-- ============================================================
CREATE POLICY ledger_select ON ledger_entries
  FOR SELECT USING (is_group_member(group_id, auth.uid()));

-- Insert only via backend (service role)

-- ============================================================
-- SETTLEMENTS
-- ============================================================
CREATE POLICY settlements_select ON settlements
  FOR SELECT USING (is_group_member(group_id, auth.uid()));

CREATE POLICY settlement_items_select ON settlement_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM settlements s WHERE s.id = settlement_id AND is_group_member(s.group_id, auth.uid()))
  );

-- ============================================================
-- PAYMENT OBLIGATIONS
-- ============================================================
CREATE POLICY obligations_select ON payment_obligations
  FOR SELECT USING (is_group_member(group_id, auth.uid()));

-- ============================================================
-- PAYMENT AUTHORIZATIONS
-- ============================================================
CREATE POLICY auth_select ON payment_authorizations
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY auth_update ON payment_authorizations
  FOR UPDATE USING (user_id = auth.uid() AND status = 'PENDING');

-- ============================================================
-- AUTHORIZATION EVENTS
-- ============================================================
CREATE POLICY auth_events_select ON authorization_events
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM payment_authorizations pa WHERE pa.id = authorization_id AND pa.user_id = auth.uid())
  );

-- ============================================================
-- PAYMENT ATTEMPTS
-- ============================================================
CREATE POLICY attempts_select ON payment_attempts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM payment_authorizations pa WHERE pa.id = authorization_id AND pa.user_id = auth.uid())
  );

-- ============================================================
-- MANUAL PAYMENT CONFIRMATIONS
-- ============================================================
CREATE POLICY manual_select ON manual_payment_confirmations
  FOR SELECT USING (debtor_user_id = auth.uid() OR creditor_user_id = auth.uid());

CREATE POLICY manual_insert ON manual_payment_confirmations
  FOR INSERT WITH CHECK (debtor_user_id = auth.uid());

CREATE POLICY manual_update ON manual_payment_confirmations
  FOR UPDATE USING (creditor_user_id = auth.uid() OR debtor_user_id = auth.uid());

-- ============================================================
-- DISPUTES
-- ============================================================
CREATE POLICY disputes_select ON disputes
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM expenses e
      WHERE e.id = expense_id AND is_group_admin(e.group_id, auth.uid())
    )
  );

CREATE POLICY disputes_insert ON disputes
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE POLICY notif_select ON notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY notif_update ON notifications
  FOR UPDATE USING (user_id = auth.uid());

-- ============================================================
-- TERMS ACCEPTANCES
-- ============================================================
CREATE POLICY terms_select ON terms_acceptances
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY terms_insert ON terms_acceptances
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================================
-- SCHEDULE (admin only)
-- ============================================================
CREATE POLICY schedule_select ON settlement_schedules
  FOR SELECT USING (is_group_member(group_id, auth.uid()));

CREATE POLICY schedule_update ON settlement_schedules
  FOR UPDATE USING (is_group_admin(group_id, auth.uid()));

-- ============================================================
-- AUDIT LOGS (read by admin via service role only in admin panel)
-- No policies for regular users
-- ============================================================

-- REFUNDS (service role only, no user policies)

-- PUSH DELIVERIES (service role only)

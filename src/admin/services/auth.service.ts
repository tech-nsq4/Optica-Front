export interface SubscriberUser {
  id: number;
  name: string;
  phone: string;
  email: string;
  title: string;
  employee_no: string | null;
  all_branches: boolean;
  default_branch_id: number;
  must_change_password: boolean;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
  subscriber?: { id: number; name: string; slug: string; status: string };
}

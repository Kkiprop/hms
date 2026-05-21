export interface ApiListResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  phone_number?: string;
  is_active?: boolean;
}

export interface Group {
  id: number;
  name: string;
  permissions: number[];
}

export interface AuthToken {
  key: string;
  user: number;
  user_email: string;
  created: string;
}

export interface OutstandingToken {
  id: number;
  user: number | null;
  user_email?: string | null;
  jti: string;
  token: string;
  created_at: string;
  expires_at: string;
}

export interface BlacklistedToken {
  id: number;
  token: number;
  blacklisted_at: string;
  token_detail?: OutstandingToken;
}

export interface Patient {
  id: number;
  patient_id: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  date_of_birth: string;
  gender: string;
  phone_number: string;
  email?: string;
  city: string;
  address: string;
  blood_group?: string;
  national_id?: string;
  marital_status?: string;
  occupation?: string;
  next_of_kin_name: string;
  next_of_kin_relationship: string;
  next_of_kin_phone: string;
  next_of_kin_address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
}

export interface DepartmentVisitSnapshot {
  id: number;
  visit_type: string;
  status: string;
  chief_complaint: string;
  admitted_at: string | null;
  discharged_at: string | null;
  created_at: string;
}

export interface DepartmentPatient {
  id: number;
  patient_id: string;
  date_of_birth: string;
  gender: string;
  blood_group: string;
  created_at: string;
  active_visit: DepartmentVisitSnapshot | null;
  history_counts: {
    visits: number;
    appointments: number;
    diagnoses: number;
    notes: number;
    prescriptions: number;
    lab_orders: number;
    documents: number;
  };
}

export interface PatientJourneyEvent {
  source: string;
  event_type: string;
  title: string;
  summary: string;
  occurred_at: string;
  visit_id: number | null;
  actor: string | null;
  metadata: Record<string, string | number | boolean | null | undefined | object>;
}

export interface PatientJourneyResponse {
  patient_id: string;
  journey: PatientJourneyEvent[];
}

export interface Prescription {
  id: number;
  patient: number;
  visit: number | null;
  prescribed_by: number;
  drug: number | null;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration_days: number;
  route: string;
  instructions: string;
  status: string;
  created_at: string;
}

export interface Appointment {
  id: number;
  patient_name: string;
  doctor_name: string;
  patient: number;
  doctor: number;
  scheduled_date: string;
  scheduled_time: string;
  status: string;
  queue_number: number;
  queue_status: string;
  reason: string;
  visit?: number | null;
}

export interface DoctorAvailability {
  id: number;
  doctor: number;
  doctor_name: string;
  weekday: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
  location: string;
  is_active: boolean;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description: string;
}

export interface StaffProfile {
  id: number;
  user: number;
  department: number | null;
  employee_id: string;
  specialization: string;
  license_number: string;
  hire_date: string | null;
  bio: string;
  user_detail?: User;
}

export interface Shift {
  id: number;
  staff: number;
  start_time: string;
  end_time: string;
  ward: string;
  status: string;
  notes: string;
  staff_detail?: StaffProfile;
}

export interface TestCatalog {
  id: number;
  code: string;
  name: string;
  category: string;
  sample_type: string;
  price: string;
  turnaround_hours: number;
}

export interface TestOrder {
  id: number;
  patient: number;
  visit: number | null;
  ordered_by: number;
  test: number;
  status: string;
  clinical_notes: string;
  created_at: string;
}

export interface TestResult {
  id: number;
  order: number;
  reviewed_by: number | null;
  summary: string;
  result_data: Record<string, string | number | boolean | null>;
  attachment: string;
  verified_at: string | null;
  created_at: string;
}

export interface Drug {
  id: number;
  name: string;
  generic_name: string;
  category: string;
  stock_quantity: number;
  reorder_level: number;
  batch_number: string;
  expiry_date: string;
  supplier: number | null;
  unit_price: string;
  is_low_stock: boolean;
  is_expiring_soon: boolean;
}

export interface PrescriptionDispense {
  id: number;
  prescription: number;
  drug: number;
  dispensed_by: number;
  quantity_dispensed: number;
  instructions: string;
  status: string;
  created_at: string;
}

export interface ServiceCatalog {
  id: number;
  code: string;
  name: string;
  department: string;
  unit_price: string;
  description: string;
}

export interface InvoiceItem {
  id: number;
  invoice: number;
  service: number | null;
  description: string;
  quantity: string;
  unit_price: string;
  amount: string;
}

export interface Payment {
  id: number;
  invoice: number;
  amount: string;
  method: string;
  reference: string;
  paid_at: string;
}

export interface InsuranceClaim {
  id: number;
  invoice: number;
  insurer_name: string;
  policy_number: string;
  claim_number: string;
  approved_amount: string;
  status: string;
  notes: string;
}

export interface Invoice {
  id: number;
  patient: number;
  visit: number | null;
  invoice_number: string;
  status: string;
  subtotal: string;
  discount_amount: string;
  total_amount: string;
  due_date: string | null;
  created_at: string;
  items: InvoiceItem[];
  payments: Payment[];
  insurance_claim?: InsuranceClaim | null;
}

export interface Supplier {
  id: number;
  name: string;
  contact_person: string;
  phone_number: string;
  email: string;
  address: string;
}

export interface InventoryItem {
  id: number;
  sku: string;
  name: string;
  item_type: string;
  category: string;
  unit: string;
  stock_on_hand: string;
  reorder_level: string;
  supplier: number | null;
  location: string;
  notes: string;
  low_stock: boolean;
}

export interface StockMovement {
  id: number;
  item: number;
  movement_type: string;
  quantity: string;
  reference: string;
  notes: string;
  created_at: string;
}

export interface DashboardReport {
  patients: number;
  active_invoices: number;
  revenue_total: string | number;
  top_diagnoses: Array<{ title: string; total: number }>;
}

export interface RevenueReportRow {
  method: string;
  total: string | number;
}

export interface PatientStatsReportRow {
  gender: string;
  city: string;
  total: number;
}

export interface DiseaseTrendRow {
  title: string;
  total: number;
}

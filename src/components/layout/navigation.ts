import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  BarChart3,
  BedDouble,
  Building2,
  Calendar,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  FileText,
  History,
  LayoutDashboard,
  Pill,
  Receipt,
  Settings,
  Shield,
  Stethoscope,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react';
import type { Role } from '@/types/api';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  permission?: string | string[];
  end?: boolean;
}

export interface RoleWorkspaceConfig {
  role: Role;
  workspaceLabel: string;
  basePath: string;
  items: NavItem[];
}

export const ROLE_NAV_CONFIG: Record<Role, RoleWorkspaceConfig> = {
  admin: {
    role: 'admin',
    workspaceLabel: 'HOSPITAL WORKSPACE',
    basePath: '/admin',
    items: [
      { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
      { label: 'Patients', to: '/admin/patients', icon: Users, permission: 'patients.view' },
      { label: 'Doctors', to: '/admin/doctors', icon: Stethoscope, permission: 'doctors.view' },
      {
        label: 'Appointments',
        to: '/admin/appointments',
        icon: Calendar,
        permission: 'appointments.view',
      },
      {
        label: 'Admissions',
        to: '/admin/admissions',
        icon: BedDouble,
        permission: 'admissions.view',
      },
      {
        label: 'Wards & Beds',
        to: '/admin/wards',
        icon: Building2,
        permission: ['wards.view', 'wards.manage'],
      },
      { label: 'Billing', to: '/admin/billing', icon: CreditCard, permission: 'invoices.view' },
      { label: 'Reports', to: '/admin/reports', icon: BarChart3, permission: 'reports.operational' },
      { label: 'User Management', to: '/admin/users', icon: UserCog, permission: 'users.view' },
      { label: 'Roles & Access', to: '/admin/roles', icon: Shield, permission: 'roles.view' },
      { label: 'Audit Logs', to: '/admin/audit-logs', icon: History, permission: 'audit_logs.view' },
      { label: 'Settings', to: '/admin/settings', icon: Settings, permission: 'settings.view' },
    ],
  },
  receptionist: {
    role: 'receptionist',
    workspaceLabel: 'RECEPTION DESK',
    basePath: '/reception',
    items: [
      { label: 'Overview', to: '/reception', icon: LayoutDashboard, end: true },
      { label: 'Patients', to: '/reception/patients', icon: Users, permission: 'patients.view' },
      {
        label: 'Appointments',
        to: '/reception/appointments',
        icon: Calendar,
        permission: 'appointments.view',
      },
      {
        label: 'Admissions & Beds',
        to: '/reception/admissions',
        icon: BedDouble,
        permission: 'admissions.view',
      },
      {
        label: 'Billing & Counter',
        to: '/reception/billing',
        icon: Receipt,
        permission: 'invoices.view',
      },
      {
        label: 'Doctors',
        to: '/reception/doctors',
        icon: Stethoscope,
        permission: 'doctors.view',
      },
    ],
  },
  doctor: {
    role: 'doctor',
    workspaceLabel: 'CLINICAL WORKSPACE',
    basePath: '/doctor',
    items: [
      { label: 'Overview', to: '/doctor', icon: LayoutDashboard, end: true },
      {
        label: 'My Appointments',
        to: '/doctor/appointments',
        icon: Calendar,
        permission: 'appointments.view',
      },
      { label: 'My Patients', to: '/doctor/patients', icon: Users, permission: 'patients.view' },
      {
        label: 'Prescriptions',
        to: '/doctor/prescriptions',
        icon: Pill,
        permission: 'prescriptions.view',
      },
      {
        label: 'Availability & Leave',
        to: '/doctor/availability',
        icon: CalendarClock,
        permission: 'schedules.manage',
      },
    ],
  },
  accountant: {
    role: 'accountant',
    workspaceLabel: 'FINANCE WORKSPACE',
    basePath: '/finance',
    items: [
      { label: 'Overview', to: '/finance', icon: LayoutDashboard, end: true },
      {
        label: 'Invoices & Payments',
        to: '/finance/invoices',
        icon: CreditCard,
        permission: 'invoices.view',
      },
      {
        label: 'Service Price List',
        to: '/finance/services',
        icon: ClipboardList,
        permission: 'services.view',
      },
      {
        label: 'Hospital Expenses',
        to: '/finance/expenses',
        icon: Wallet,
        permission: 'expenses.view',
      },
      {
        label: 'Financial Reports',
        to: '/finance/reports',
        icon: FileSpreadsheet,
        permission: 'reports.financial',
      },
    ],
  },
  patient: {
    role: 'patient',
    workspaceLabel: 'PATIENT PORTAL',
    basePath: '/portal',
    items: [
      { label: 'Overview', to: '/portal', icon: LayoutDashboard, end: true },
      {
        label: 'Find Doctors',
        to: '/portal/doctors',
        icon: Stethoscope,
        permission: 'doctors.view',
      },
      {
        label: 'Book Appointment',
        to: '/portal/book',
        icon: Calendar,
        permission: 'appointments.create',
      },
      {
        label: 'My Appointments',
        to: '/portal/appointments',
        icon: Activity,
        permission: 'appointments.view',
      },
      {
        label: 'Prescriptions',
        to: '/portal/prescriptions',
        icon: Pill,
        permission: 'prescriptions.view',
      },
      {
        label: 'Medical Records',
        to: '/portal/records',
        icon: FileText,
        permission: 'medical_records.view',
      },
      { label: 'Bills & Receipts', to: '/portal/bills', icon: Receipt, permission: 'invoices.view' },
      { label: 'My Profile', to: '/portal/profile', icon: Users },
    ],
  },
};
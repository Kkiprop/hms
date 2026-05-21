import { useState } from "react";

import { DataTable } from "@/components/DataTable";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { useCreateAuthToken, useCreateGroup, useCreateUser, useAuthTokens, useBlacklistedTokens, useBlacklistToken, useGroups, useOutstandingTokens, useUsers } from "@/features/accounts/api";
import { useDepartments, useShifts, useStaffProfiles } from "@/features/staff/api";
import { usePatients } from "@/features/patients/api";
import { useAppointments } from "@/features/appointments/api";
import { useInvoices } from "@/features/billing/api";
import { useDrugs } from "@/features/pharmacy/api";
import { useTestOrders } from "@/features/lab/api";
import { useInventoryItems } from "@/features/inventory/api";

export function AdminOperationsPage() {
  const { data: users = [] } = useUsers();
  const { data: groups = [] } = useGroups();
  const { data: tokens = [] } = useAuthTokens();
  const { data: outstanding = [] } = useOutstandingTokens();
  const { data: blacklisted = [] } = useBlacklistedTokens();
  const { data: patients = [] } = usePatients();
  const { data: appointments = [] } = useAppointments();
  const { data: departments = [] } = useDepartments();
  const { data: staffProfiles = [] } = useStaffProfiles();
  const { data: shifts = [] } = useShifts();
  const { data: invoices = [] } = useInvoices();
  const { data: drugs = [] } = useDrugs();
  const { data: testOrders = [] } = useTestOrders();
  const { data: inventoryItems = [] } = useInventoryItems();

  const createUser = useCreateUser();
  const createGroup = useCreateGroup();
  const createToken = useCreateAuthToken();
  const blacklistToken = useBlacklistToken();

  const [userForm, setUserForm] = useState({ email: "", first_name: "", last_name: "", role: "doctor", phone_number: "", password: "" });
  const [groupName, setGroupName] = useState("");
  const [tokenUser, setTokenUser] = useState("");
  const [blacklistId, setBlacklistId] = useState("");

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Operations" subtitle="Frontend control surface for the resources that are available from Django admin. Use this for user access, tokens, and a hospital-wide view of operational models." />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Users" value={users.length} helper="Application users and staff access" />
        <StatCard label="Groups" value={groups.length} helper="Authorization groups exposed in frontend" />
        <StatCard label="Tokens" value={tokens.length} helper="DRF auth tokens currently issued" />
        <StatCard label="Outstanding JWT" value={outstanding.length} helper="Outstanding token records" />
        <StatCard label="Blacklisted JWT" value={blacklisted.length} helper="Explicitly blacklisted tokens" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createUser.mutate(userForm); }}>
          <h3 className="font-display text-2xl text-ink">Add User</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <input className="field" placeholder="Email" value={userForm.email} onChange={(event) => setUserForm((state) => ({ ...state, email: event.target.value }))} />
            <input className="field" placeholder="First name" value={userForm.first_name} onChange={(event) => setUserForm((state) => ({ ...state, first_name: event.target.value }))} />
            <input className="field" placeholder="Last name" value={userForm.last_name} onChange={(event) => setUserForm((state) => ({ ...state, last_name: event.target.value }))} />
            <select aria-label="User role" title="User role" className="field" value={userForm.role} onChange={(event) => setUserForm((state) => ({ ...state, role: event.target.value }))}>
              <option value="admin">Admin</option>
              <option value="doctor">Doctor</option>
              <option value="nurse">Nurse</option>
              <option value="pharmacist">Pharmacist</option>
              <option value="lab_technician">Lab Technician</option>
              <option value="receptionist">Receptionist</option>
            </select>
            <input className="field" placeholder="Phone number" value={userForm.phone_number} onChange={(event) => setUserForm((state) => ({ ...state, phone_number: event.target.value }))} />
            <input className="field" placeholder="Password" type="password" value={userForm.password} onChange={(event) => setUserForm((state) => ({ ...state, password: event.target.value }))} />
          </div>
          <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">Create user</button>
        </form>

        <div className="grid gap-6">
          <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createGroup.mutate({ name: groupName }); }}>
            <h3 className="font-display text-2xl text-ink">Add Group</h3>
            <input className="field" placeholder="Group name" value={groupName} onChange={(event) => setGroupName(event.target.value)} />
            <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">Create group</button>
          </form>

          <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createToken.mutate({ user: Number(tokenUser) }); }}>
            <h3 className="font-display text-2xl text-ink">Add Auth Token</h3>
            <input className="field" placeholder="User ID" value={tokenUser} onChange={(event) => setTokenUser(event.target.value)} />
            <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">Create token</button>
          </form>

          <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); blacklistToken.mutate({ token: Number(blacklistId) }); }}>
            <h3 className="font-display text-2xl text-ink">Blacklist Outstanding Token</h3>
            <input className="field" placeholder="Outstanding token ID" value={blacklistId} onChange={(event) => setBlacklistId(event.target.value)} />
            <button className="rounded-2xl bg-coral px-5 py-3 text-sm font-semibold text-white" type="submit">Blacklist token</button>
          </form>
        </div>
      </div>

      <DataTable columns={[{ header: "User", render: (row) => `${row.first_name} ${row.last_name}` }, { header: "Email", render: (row) => row.email }, { header: "Role", render: (row) => row.role }, { header: "Active", render: (row) => (row.is_active ? "Yes" : "No") }]} rows={users} />
      <div className="grid gap-6 xl:grid-cols-2">
        <DataTable columns={[{ header: "Group", render: (row) => row.name }, { header: "Permissions", render: (row) => row.permissions.length }]} rows={groups} />
        <DataTable columns={[{ header: "Token", render: (row) => `${row.key.slice(0, 10)}...` }, { header: "User", render: (row) => row.user_email }, { header: "Created", render: (row) => row.created.slice(0, 10) }]} rows={tokens} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <DataTable columns={[{ header: "Outstanding ID", render: (row) => row.id }, { header: "User", render: (row) => row.user_email ?? "-" }, { header: "Expires", render: (row) => row.expires_at.slice(0, 10) }]} rows={outstanding} />
        <DataTable columns={[{ header: "Blacklist ID", render: (row) => row.id }, { header: "Outstanding Token", render: (row) => row.token }, { header: "Blacklisted At", render: (row) => row.blacklisted_at.slice(0, 10) }]} rows={blacklisted} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Patients" value={patients.length} helper="Managed from Patients module" />
        <StatCard label="Appointments" value={appointments.length} helper="Managed from Appointments module" />
        <StatCard label="Departments" value={departments.length} helper="Managed from Staff module" />
        <StatCard label="Staff Profiles" value={staffProfiles.length} helper="Managed from Staff module" />
        <StatCard label="Shifts" value={shifts.length} helper="Managed from Staff module" />
        <StatCard label="Invoices" value={invoices.length} helper="Managed from Billing module" />
        <StatCard label="Drugs" value={drugs.length} helper="Managed from Pharmacy module" />
        <StatCard label="Lab Orders" value={testOrders.length} helper="Managed from Laboratory module" />
        <StatCard label="Inventory Items" value={inventoryItems.length} helper="Managed from Inventory module" />
      </div>
    </div>
  );
}
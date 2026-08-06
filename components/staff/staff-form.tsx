'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { StaffMember, RoleType, EmploymentStatus, EmploymentType } from '@/lib/mock-staff-data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Save, ArrowLeft, Check, AlertCircle } from 'lucide-react';

interface StaffFormProps {
  initialData?: StaffMember;
  isEdit?: boolean;
}

export function StaffForm({ initialData, isEdit = false }: StaffFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    address: initialData?.address || '',
    staffId: initialData?.id || `STF-${Math.floor(100 + Math.random() * 900)}`,
    department: initialData?.department || 'Sales & Operations',
    jobTitle: initialData?.jobTitle || '',
    role: (initialData?.role || 'Cashier') as RoleType,
    branch: initialData?.branch || 'Etim Edem Park Main Store, Calabar',
    employmentType: (initialData?.employmentType || 'Full-Time') as EmploymentType,
    status: (initialData?.status || 'Active') as EmploymentStatus,
    emergencyName: initialData?.emergencyContact.name || '',
    emergencyRelationship: initialData?.emergencyContact.relationship || '',
    emergencyPhone: initialData?.emergencyContact.phone || '',
    notes: initialData?.notes || '',
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => {
      router.push('/staff');
    }, 1200);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={() => router.back()} className="text-xs font-semibold">
          <ArrowLeft className="w-4 h-4 mr-1" /> Cancel & Return
        </Button>

        <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-9">
          <Save className="w-4 h-4 mr-1.5" />
          <span>{isEdit ? 'Save Staff Changes' : 'Create Staff Record'}</span>
        </Button>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Staff profile successfully saved! Redirecting to directory...</span>
        </div>
      )}

      {/* Main Staff Form */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white">
            {isEdit ? `Edit Staff Member — ${formData.staffId}` : 'Register New Staff Member'}
          </CardTitle>
        </CardHeader>

        <CardContent className="pt-6 space-y-6 text-xs">
          {/* Photo Upload Placeholder */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            <div className="w-16 h-16 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-500 flex items-center justify-center font-bold text-lg shrink-0">
              {formData.name ? formData.name.substring(0, 2).toUpperCase() : 'ST'}
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 dark:text-white">Staff Profile Photo</h4>
              <p className="text-[11px] text-slate-500">
                Upload JPG or PNG passport photograph for staff ID card verification.
              </p>
              <Button type="button" variant="outline" size="sm" className="h-7 text-[11px] font-semibold">
                <Upload className="w-3 h-3 mr-1" /> Select Photo
              </Button>
            </div>
          </div>

          {/* Section 1: Basic Information */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              1. Basic Personal Information
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Mercy Edet John"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Staff ID Number *
                </label>
                <input
                  type="text"
                  name="staffId"
                  required
                  value={formData.staffId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="staff@mercibonventures.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Phone Number *
                </label>
                <input
                  type="text"
                  name="phone"
                  required
                  placeholder="+234 803 000 0000"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Residential Address *
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  placeholder="e.g. 14 Etim Edem Park Road, Calabar"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Role, Department & Branch */}
          <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              2. Employment Role & Permissions Assignment
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  System Role *
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Owner">Owner</option>
                  <option value="Administrator">Administrator</option>
                  <option value="Store Manager">Store Manager</option>
                  <option value="Cashier">Cashier</option>
                  <option value="Inventory Officer">Inventory Officer</option>
                  <option value="Sales Representative">Sales Representative</option>
                  <option value="Procurement Officer">Procurement Officer</option>
                  <option value="Finance Officer">Finance Officer</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  name="jobTitle"
                  required
                  placeholder="e.g. Head Sales Cashier"
                  value={formData.jobTitle}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Department *
                </label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Sales & Operations">Sales & Operations</option>
                  <option value="Store Management">Store Management</option>
                  <option value="Warehouse & Logistics">Warehouse & Logistics</option>
                  <option value="Finance & Accounts">Finance & Accounts</option>
                  <option value="Procurement">Procurement</option>
                  <option value="Executive">Executive</option>
                  <option value="Audit & Compliance">Audit & Compliance</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Assigned Branch Depot *
                </label>
                <select
                  name="branch"
                  value={formData.branch}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Etim Edem Park Main Store, Calabar">Etim Edem Park Main Store, Calabar</option>
                  <option value="Watt Market Annex, Calabar">Watt Market Annex, Calabar</option>
                  <option value="Bogobiri Depot, Calabar">Bogobiri Depot, Calabar</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Employment Type
                </label>
                <select
                  name="employmentType"
                  value={formData.employmentType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Shift-Worker">Shift-Worker</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Employment Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="On Duty">On Duty</option>
                  <option value="Off Duty">Off Duty</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending Invitation">Pending Invitation</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Emergency Contact */}
          <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              3. Emergency Next of Kin Contact
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Contact Person Name
                </label>
                <input
                  type="text"
                  name="emergencyName"
                  placeholder="e.g. Edet John"
                  value={formData.emergencyName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Relationship
                </label>
                <input
                  type="text"
                  name="emergencyRelationship"
                  placeholder="e.g. Spouse / Sibling"
                  value={formData.emergencyRelationship}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Emergency Phone
                </label>
                <input
                  type="text"
                  name="emergencyPhone"
                  placeholder="+234 802 000 0000"
                  value={formData.emergencyPhone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Notes */}
          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              Administrative & Special Notes
            </label>
            <textarea
              name="notes"
              rows={3}
              placeholder="Enter special access notes, guarantors information, or shift constraints..."
              value={formData.notes}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={() => router.back()} className="h-9 font-semibold">
              Cancel
            </Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white h-9 font-bold">
              <Save className="w-4 h-4 mr-1.5" />
              <span>{isEdit ? 'Save Changes' : 'Create Staff Member'}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

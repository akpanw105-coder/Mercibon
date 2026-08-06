'use client';

import React from 'react';
import { FinanceHeader } from '@/components/finance/finance-header';
import { ExpenseForm } from '@/components/finance/expense-form';

export default function NewExpensePage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <FinanceHeader
        title="Record New Expense"
        description="Log operational disbursements, logistics, rent, fuel, or staff expenses."
        backHref="/finance/expenses"
        currentTab="new-expense"
      />
      <ExpenseForm />
    </div>
  );
}

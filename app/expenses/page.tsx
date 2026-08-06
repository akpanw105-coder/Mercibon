'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ExpensesRedirectPage() {
  const router = Router();

  useEffect(() => {
    router.replace('/finance/expenses');
  }, [router]);

  return (
    <div className="p-8 text-center text-xs text-slate-500 font-bold">
      Redirecting to Finance & Expenses Directory...
    </div>
  );
}

function Router() {
  return useRouter();
}

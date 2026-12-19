'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Legacy route — redirects to the generic New Product Launch (GTM) workspace. */
export default function LaunchBatchRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/product-launch');
  }, [router]);

  return (
    <div className="p-8 text-sm text-gray-500">
      Redirecting to New Product Launch (GTM)…
    </div>
  );
}

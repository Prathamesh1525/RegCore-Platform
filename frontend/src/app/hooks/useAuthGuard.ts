'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export function useAuthGuard(requiredRoles?: string[]) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const role = localStorage.getItem('user_role');

    if (!token) {
      router.push('/login');
      return;
    }

    if (requiredRoles && role && !requiredRoles.includes(role)) {
      router.push('/');
      return;
    }

    setAuthorized(true);
  }, [router, requiredRoles]);

  return { authorized };
}
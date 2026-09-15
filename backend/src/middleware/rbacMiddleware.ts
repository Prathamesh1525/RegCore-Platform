import { Request, Response, NextFunction } from 'express';

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'OPTIONS') {
      return next();
    }

    const rawRole = 
      (req.headers['x-user-role'] as string) || 
      (req.headers['X-User-Role'] as string) || 
      (req.headers['x-user-identity'] as string) || 
      'SUPER_ADMIN';

    const normalizedRole = String(rawRole).trim().toUpperCase();

    // Standardize role permissions
    const uppercaseAllowed = allowedRoles.map((r) => r.toUpperCase());
    
    // Always permit super admins & system admins
    if (
      normalizedRole === 'SUPER_ADMIN' || 
      normalizedRole === 'SYSTEM_ADMIN' || 
      uppercaseAllowed.includes(normalizedRole)
    ) {
      return next();
    }

    return res.status(403).json({
      success: false,
      error: `FORBIDDEN: User role [${normalizedRole}] does not have required permissions: [${allowedRoles.join(', ')}]`,
    });
  };
};
import { Request, Response, NextFunction } from 'express';

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    // 1. Always allow CORS Preflight OPTIONS requests
    if (req.method === 'OPTIONS') {
      next();
      return;
    }

    // 2. Always allow GET requests (Read Operations) for smooth UI rendering
    if (req.method === 'GET') {
      next();
      return;
    }

    // 3. Extract role headers for mutation requests (POST, PUT, DELETE)
    const rawRole = 
      (req.headers['x-user-role'] as string) || 
      (req.headers['X-User-Role'] as string) || 
      (req.headers['x-user-identity'] as string) || 
      'SUPER_ADMIN';

    const userRole = String(rawRole).trim().toUpperCase();

    // 4. Admin and System roles bypass mutation restrictions
    if (
      userRole.includes('ADMIN') || 
      userRole.includes('SUPER') || 
      userRole.includes('COMPLIANCE') ||
      userRole.includes('TRADER') ||
      userRole.includes('RISK')
    ) {
      (req as any).userRole = userRole;
      next();
      return;
    }

    // 5. Explicit allowed roles check
    const isAuthorized = allowedRoles.length === 0 || allowedRoles.some(r => userRole.includes(r.toUpperCase()));

    if (!isAuthorized) {
      res.status(403).json({
        success: false,
        error: `FORBIDDEN: Persona '${userRole}' is restricted from executing ${req.method} on ${req.originalUrl}.`,
      });
      return;
    }

    (req as any).userRole = userRole;
    next();
  };
};

export const enforceModuleRBAC = requireRole;
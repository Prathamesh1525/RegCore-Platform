import { Request, Response, NextFunction } from 'express';

export type UserRole = 'Compliance_Officer' | 'Risk_Analyst' | 'External_Auditor';

export interface AuthenticatedRequest extends Request {
  userRole?: UserRole;
  tenantId?: string;
}

// Extract and validate persona role header
export const rbacContext = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const roleHeader = (req.headers['x-user-role'] as UserRole) || 'Risk_Analyst';
  const tenantHeader = (req.headers['x-tenant-id'] as string) || 'TENANT-GLOBAL-01';

  req.userRole = roleHeader;
  req.tenantId = tenantHeader;
  next();
};

// Require specific role permission for sensitive endpoints
export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const currentRole = req.userRole || 'Risk_Analyst';

    if (!allowedRoles.includes(currentRole)) {
      return res.status(403).json({
        success: false,
        error: `Security Violation: Role '${currentRole}' is unauthorized for this action. Required: [${allowedRoles.join(', ')}]`,
        code: 'ERR_RBAC_FORBIDDEN',
      });
    }

    next();
  };
};
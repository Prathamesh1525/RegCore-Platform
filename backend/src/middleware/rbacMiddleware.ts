import { Request, Response, NextFunction } from 'express';

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = (req.headers['x-user-role'] as string) || 'COMPLIANCE_OFFICER';

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: `FORBIDDEN: Role '${userRole}' lacks sufficient privileges. Required: [${allowedRoles.join(', ')}]`,
      });
    }

    next();
  };
};
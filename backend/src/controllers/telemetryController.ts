import { Request, Response } from 'express';

export const getDiscoveredRoutes = async (req: Request, res: Response) => {
  // Registered module endpoints for dynamic auto-discovery & QA telemetry
  const systemEndpoints = [
    { name: 'Gateway Health Check', path: '/health', method: 'GET', category: 'BACKEND_API', expectedStatus: 200 },
    { name: 'SA-CCR Rules Engine', path: '/api/v1/rules/calculate-saccr', method: 'GET', category: 'BACKEND_API', expectedStatus: 200 },
    { name: 'Liquidity Stress Engine', path: '/api/v1/liquidity/stress-test', method: 'GET', category: 'BACKEND_API', expectedStatus: 200 },
    { name: 'COREP Cell Audit Lineage', path: '/api/v1/drilldown/C_07_00', method: 'DATABASE_LINEAGE', expectedStatus: 200 },
    { name: 'Financial Trade Blotter Stream', path: '/api/v1/blotter', method: 'BACKEND_API', expectedStatus: 200 },
    { name: 'User Management & RBAC Listing', path: '/api/v1/users', method: 'GET', category: 'SECURITY_RBAC', expectedStatus: 200 },
    { name: 'RBAC Privilege Escalation Guard', path: '/api/v1/users/USR-001', method: 'PATCH', category: 'SECURITY_RBAC', expectedStatus: 403 },
  ];

  return res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    count: systemEndpoints.length,
    endpoints: systemEndpoints,
  });
};
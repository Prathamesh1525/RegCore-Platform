import { Request, Response } from 'express';

export const getDiscoveredRoutes = async (req: Request, res: Response) => {
  // Registered module endpoints for auto-discovery
  const systemEndpoints = [
    { name: 'Gateway Health', path: '/health', method: 'GET', category: 'BACKEND_API' },
    { name: 'SA-CCR Rules Engine', path: '/api/v1/rules/calculate-saccr', method: 'GET', category: 'BACKEND_API' },
    { name: 'Liquidity Stress Engine', path: '/api/v1/liquidity/stress-test', method: 'GET', category: 'BACKEND_API' },
    { name: 'COREP Cell Audit Lineage', path: '/api/v1/drilldown/C_07_00', method: 'DATABASE_LINEAGE' },
    { name: 'Financial Trade Blotter Stream', path: '/api/v1/blotter', method: 'BACKEND_API' },
    { name: 'User Management & RBAC', path: '/api/v1/users', method: 'SECURITY_RBAC' },
  ];

  return res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    count: systemEndpoints.length,
    endpoints: systemEndpoints,
  });
};
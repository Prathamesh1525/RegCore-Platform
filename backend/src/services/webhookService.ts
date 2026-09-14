export interface AuditWebhookPayload {
  eventId: string;
  eventType: 'TRADE_CREATED' | 'TRADE_UPDATED' | 'STRESS_TEST_EXECUTED' | 'XBRL_REPORT_GENERATED';
  timestamp: string;
  actor: string;
  details: Record<string, any>;
}

export const dispatchAuditWebhook = async (payload: AuditWebhookPayload) => {
  const webhookUrl = process.env.AUDIT_WEBHOOK_URL;
  if (!webhookUrl) {
    console.log(`[AUDIT LOG LOCAL] ${payload.eventType} triggered by ${payload.actor}`);
    return;
  }

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-RegCore-Signature': 'sha256-institutional-hmac-v1',
      },
      body: JSON.stringify(payload),
    });
  } catch (err: any) {
    console.error(`[WEBHOOK DISPATCH FAILED] ${err.message}`);
  }
};
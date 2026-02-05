/**
 * n8n Client for triggering workflows and webhooks
 */

const N8N_BASE_URL = process.env.N8N_BASE_URL || 'https://n8n.menugenius.app';
const N8N_API_KEY = process.env.N8N_API_KEY;

export interface ApprovalPayload {
    menu_id: string;
    action: 'approved' | 'rejected';
    rejection_reason?: string;
}

/**
 * Trigger n8n webhook for menu approval/rejection
 */
export async function triggerMenuApproval(payload: ApprovalPayload) {
    const webhookUrl = process.env.N8N_WEBHOOK_APPROVAL_URL;

    if (!webhookUrl) {
        throw new Error('N8N_WEBHOOK_APPROVAL_URL not configured');
    }

    const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error(`n8n webhook failed: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Trigger manual menu generation workflow
 */
export async function triggerManualGeneration(restaurantId: string) {
    const response = await fetch(`${N8N_BASE_URL}/webhook/manual-generation`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(N8N_API_KEY && { 'X-N8N-API-KEY': N8N_API_KEY }),
        },
        body: JSON.stringify({ restaurant_id: restaurantId }),
    });

    if (!response.ok) {
        throw new Error(`Failed to trigger generation: ${response.statusText}`);
    }

    return response.json();
}

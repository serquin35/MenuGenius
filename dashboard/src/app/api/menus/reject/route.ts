import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { triggerMenuApproval } from '@/lib/n8n-client';

export async function POST(request: Request) {
    try {
        const { menu_id, rejection_reason } = await request.json();

        if (!menu_id) {
            return NextResponse.json(
                { error: 'menu_id is required' },
                { status: 400 }
            );
        }

        // Update menu status in database
        const { data, error } = await supabaseAdmin
            .from('menus')
            .update({
                status: 'rejected',
                rejection_reason: rejection_reason || 'No se proporcionó motivo',
                updated_at: new Date().toISOString()
            })
            .eq('id', menu_id)
            .select()
            .single();

        if (error) {
            console.error('Database error:', error);
            return NextResponse.json(
                { error: 'Failed to update menu status' },
                { status: 500 }
            );
        }

        // Trigger n8n webhook to log rejection
        try {
            await triggerMenuApproval({
                menu_id,
                action: 'rejected',
                rejection_reason: rejection_reason
            });
        } catch (webhookError) {
            console.error('n8n webhook error:', webhookError);
            // Don't fail the request if webhook fails - menu is already rejected
        }

        return NextResponse.json({
            success: true,
            menu: data
        });

    } catch (error) {
        console.error('Unexpected error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const DEAL_STAGES = {
    'pending': 'appointmentscheduled',
    'confirmed': 'qualifiedtobuy',
    'preparing': 'presentationscheduled',
    'ready': 'decisionmakerboughtin',
    'delivered': 'closedwon',
    'cancelled': 'closedlost'
};

export default async function(req) {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

        const hubspotApiKey = Deno.env.get("HUBSPOT_API_KEY");
        if (!hubspotApiKey) return Response.json({ error: 'HubSpot is not configured' }, { status: 500 });

        const { order_id } = await req.json().catch(() => ({}));
        if (!order_id) return Response.json({ error: 'order_id is required' }, { status: 400 });

        // Deal data comes from the stored order, never from the request.
        const order = await base44.asServiceRole.entities.Order.get(order_id)
            .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
        if (!order || (user.role !== 'admin' && order.customer_email !== user.email)) {
            return Response.json({ error: 'Order not found' }, { status: 404 });
        }

        const headers = { 'Authorization': `Bearer ${hubspotApiKey}`, 'Content-Type': 'application/json' };
        const hubspot = (path, body) => fetch(`https://api.hubapi.com/crm/v3/objects/${path}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(10000)
        }).then((res) => res.json());

        // Find or create the contact for the order's customer
        const searchData = await hubspot('contacts/search', {
            filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: order.customer_email }] }]
        });
        let contactId = searchData.results?.[0]?.id;
        if (!contactId) {
            const isOwnOrder = order.customer_email === user.email;
            const contactData = await hubspot('contacts', {
                properties: {
                    email: order.customer_email,
                    firstname: isOwnOrder ? user.full_name?.split(' ')[0] || '' : '',
                    lastname: isOwnOrder ? user.full_name?.split(' ').slice(1).join(' ') || '' : ''
                }
            });
            contactId = contactData.id;
        }

        const deal = await hubspot('deals', {
            properties: {
                dealname: `Order ${order.order_number || order.id}`,
                amount: order.total,
                dealstage: DEAL_STAGES[order.status] || 'appointmentscheduled',
                pipeline: 'default',
                order_id: order.id,
                order_number: order.order_number || '',
                closedate: new Date().toISOString().split('T')[0],
                description: order.items ? `Items: ${order.items.map((i) => `${i.meal_name} (${i.quantity})`).join(', ')}` : ''
            },
            associations: [
                { to: { id: contactId }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: 3 }] }
            ]
        });

        return Response.json({ success: true, deal_id: deal.id, contact_id: contactId });
    } catch (error) {
        console.error('HubSpot deal error:', error);
        return Response.json({ error: 'Failed to sync order to HubSpot' }, { status: 500 });
    }
}
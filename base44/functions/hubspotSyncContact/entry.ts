import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Syncs the signed-in user's own profile to HubSpot. Nothing is read from the request.
export default async function(req) {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

        const hubspotApiKey = Deno.env.get("HUBSPOT_API_KEY");
        if (!hubspotApiKey) return Response.json({ error: 'HubSpot is not configured' }, { status: 500 });

        const headers = { 'Authorization': `Bearer ${hubspotApiKey}`, 'Content-Type': 'application/json' };
        const hubspot = (method, path, body) => fetch(`https://api.hubapi.com/crm/v3/objects/contacts${path}`, {
            method,
            headers,
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(10000)
        });

        const contactData = {
            properties: {
                email: user.email,
                firstname: user.full_name?.split(' ')[0] || '',
                lastname: user.full_name?.split(' ').slice(1).join(' ') || '',
                lifecyclestage: 'customer',
                hs_lead_status: 'NEW',
                referral_code: user.referral_code || ''
            }
        };

        const response = await hubspot('POST', '', contactData);

        if (response.status === 409) {
            // Contact already exists, update instead
            const searchData = await hubspot('POST', '/search', {
                filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: user.email }] }]
            }).then((res) => res.json());

            const contactId = searchData.results?.[0]?.id;
            if (contactId) {
                await hubspot('PATCH', `/${contactId}`, contactData);
                return Response.json({ success: true, updated: true });
            }
        }

        return Response.json({ success: true, created: true });
    } catch (error) {
        console.error('HubSpot contact sync error:', error);
        return Response.json({ error: 'Failed to sync contact to HubSpot' }, { status: 500 });
    }
}
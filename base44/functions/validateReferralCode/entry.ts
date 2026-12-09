import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { referralStatus } from '../../shared/pricing.ts';

// Tells a signed-in customer whether a referral code is 'valid', their 'own', or 'invalid'.
export default async function(req) {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

        const { code } = await req.json().catch(() => ({}));
        return Response.json({ status: await referralStatus(base44, user, code) });
    } catch (error) {
        console.error('Referral validation error:', error);
        return Response.json({ error: 'Could not validate the referral code' }, { status: 500 });
    }
}
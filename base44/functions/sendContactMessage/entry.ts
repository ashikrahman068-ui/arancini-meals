import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const CONTACT_INBOX = 'office@arancinimeals.com';
const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// Public contact form: always emails the business inbox, never an address from the request.
export default async function(req) {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json().catch(() => ({}));

        const name = clean(body.name, 100).replace(/[\r\n]+/g, ' ');
        const email = clean(body.email, 200);
        const message = clean(body.message, 5000);
        if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return Response.json({ error: 'Please fill in all fields with a valid email.' }, { status: 400 });
        }

        await base44.asServiceRole.integrations.Core.SendEmail({
            to: CONTACT_INBOX,
            subject: `Contact Form: ${name}`,
            text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
            category: 'transactional'
        });

        return Response.json({ success: true });
    } catch (error) {
        console.error('Contact form error:', error);
        return Response.json({ error: 'Failed to send message' }, { status: 500 });
    }
}
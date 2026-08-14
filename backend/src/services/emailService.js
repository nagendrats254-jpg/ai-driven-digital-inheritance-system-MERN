const EmailEvent = require('../models/EmailEvent');
const { templates } = require('./emailTemplates');

/**
 * Email Simulation Service (Prototype Mode).
 * Persists a fully rendered email as an EmailEvent instead of calling a provider.
 * Swap `deliver()` for Resend / SendGrid / AWS SES / SMTP later — the API surface
 * used by controllers (sendEmail) stays identical, so the frontend never changes.
 */
async function deliver(/* { to, subject, body } */) {
  return { status: 'SIMULATED_SENT', provider: 'PROTOTYPE_SIMULATION' };
}

async function sendEmail({ user, type, recipient, context = {} }) {
  const template = templates[type];
  if (!template) throw new Error(`Unknown email template: ${type}`);
  const { subject, body } = template({ userName: user.name, ...context });
  const delivery = await deliver({ to: recipient, subject, body });

  return EmailEvent.create({
    user: user._id,
    recipient,
    type,
    subject,
    body,
    status: delivery.status,
    provider: delivery.provider,
  });
}

module.exports = { sendEmail };

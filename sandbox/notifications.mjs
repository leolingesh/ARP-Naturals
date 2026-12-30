// Server-side adapters. Supply trusted subscriptions and a configured mail transport.
// Intentionally disconnected from the demo. Never send customer details in alerts.
import { sendNotification } from 'web-push';
export function notify(
  event,
  { sendMail, from, to, subscription, vapidDetails, push = sendNotification },
) {
  const text = event.subject;
  const jobs = [];
  if (sendMail && from && to)
    jobs.push(
      Promise.resolve().then(() => sendMail({ from, to, subject: text, text })),
    );
  if (subscription && vapidDetails)
    jobs.push(
      Promise.resolve().then(() =>
        push(subscription, text, { vapidDetails, TTL: 300 }),
      ),
    );
  return Promise.allSettled(jobs);
}

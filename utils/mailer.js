const { RESEND_API_KEY, MAIL_FROM } = process.env;

const ENDPOINT = "https://api.resend.com/emails";
const TIMEOUT_MS = 8000;

/* Resend's REST API is a single POST, so there is no SDK here on
   purpose: one less dependency to audit and update for something Node
   can already do. */

/* Pure, so /health can ask without logging a warning every time
   somebody loads the page. */
function isConfigured() {
  return Boolean(RESEND_API_KEY && MAIL_FROM);
}

let warned = false;
function warnOnceIfUnconfigured() {
  if (warned) return;
  warned = true;
  console.warn(
    "[mailer] RESEND_API_KEY or MAIL_FROM not set — skipping outbound email.",
  );
}

/* The outcome of the most recent send, for /health to report.

   Coarse on purpose. A public endpoint should not echo a provider's
   error text back to the internet, so this keeps a status code and a
   one-word reason and drops the body, which is enough to tell "the
   domain is not verified" from "the key is wrong" from "it was never
   attempted". The recipient is never recorded. */
let lastSend = { status: "none", at: null };

function getLastSend() {
  return lastSend;
}

function noteSend(status) {
  lastSend = { status, at: new Date().toISOString() };
}

/* Returns a promise that always resolves. Transactional email is a
   nice-to-have attached to signup; the account is the thing that
   matters. If this throws into the signup chain, a bad API key or a
   slow third party turns into "account creation failed" for a real
   person standing at the form, and worse, the user record already
   exists by then so retrying hands them "email already in use."
   Nothing in here is allowed to reject. */
function sendEmail({ to, subject, html, text }) {
  if (!isConfigured()) {
    warnOnceIfUnconfigured();
    noteSend("unconfigured");
    return Promise.resolve({ sent: false, reason: "unconfigured" });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  return fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: MAIL_FROM, to: [to], subject, html, text }),
    signal: controller.signal,
  })
    .then(async (res) => {
      if (res.ok) {
        noteSend("ok");
        return { sent: true };
      }
      /* Log the status and body: a 403 here is almost always an
         unverified sending domain, and a 422 is a malformed from
         address. Both are silent otherwise. */
      const body = await res.text().catch(() => "");
      console.error(`[mailer] ${res.status} sending to ${to}: ${body.slice(0, 300)}`);
      noteSend(`http_${res.status}`);
      return { sent: false, reason: `http_${res.status}` };
    })
    .catch((err) => {
      const reason = err.name === "AbortError" ? "timeout" : err.message;
      console.error(`[mailer] failed sending to ${to}: ${reason}`);
      noteSend(err.name === "AbortError" ? "timeout" : "network_error");
      return { sent: false, reason };
    })
    .finally(() => clearTimeout(timer));
}

module.exports = { sendEmail, isConfigured, getLastSend };

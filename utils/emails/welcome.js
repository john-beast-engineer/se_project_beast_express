const APP_URL = "https://john-beast-engineer.github.io/se_project_beast/";
const ICON_URL = `${APP_URL}icon-192.png`;

/* Plain text is not a courtesy copy. Some clients show it instead of
   the HTML, spam filters read it, and a message with no text part
   scores worse than one with it. Both say the same thing. */
function text(firstName) {
  return `${firstName}, you're in.

Welcome to Be The Beast.

Signing up was the easy part, so here is what you actually signed up
for. This program works on three things at the same time, because they
do not come apart: handling what is in your head, carrying the
responsibilities you already have, and getting your body right. Most
programs pick one of the three. That is why most programs do not hold.

You start as a Persistent Wolverine. Everybody does. From there you
earn your way up to Resilient Wolf, then Relentless Rhino, then Apex
Elephant. Nobody hands you a tier. You log the work and the work moves
you.

Three things to do today:

  1. Log one workout
  2. Run one wellness tool
  3. Set your habits and check one off

Do that today and you have started.

Open the app: ${APP_URL}

I am going on this with you.

John Pettiford
NASM-CPT, PES, CES, FNS, CWC
Be The Beast
`;
}

function html(firstName) {
  /* Tables and inline styles, because email clients are not browsers:
     Gmail strips <style> blocks in some views, Outlook renders through
     Word, and flexbox is not reliable in either. A light body with a
     dark header band is the safe version of the brand. Many clients
     force a light background on dark emails and wreck them. */
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Welcome to Be The Beast</title>
</head>
<body style="margin:0;padding:0;background:#f2f2f2;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f2f2f2;">
<tr><td align="center" style="padding:24px 12px;">

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">

  <tr>
    <td align="center" style="background:#1a1a1a;padding:28px 24px;">
      <img src="${ICON_URL}" width="64" height="64" alt="Be The Beast"
           style="display:block;border:0;border-radius:14px;" />
      <div style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:0.06em;padding-top:12px;">
        BE THE BEAST
      </div>
    </td>
  </tr>

  <tr>
    <td style="padding:28px 28px 8px;">
      <div style="font-size:22px;font-weight:700;color:#1a1a1a;">
        ${firstName}, you're in.
      </div>
    </td>
  </tr>

  <tr>
    <td style="padding:8px 28px;font-size:16px;line-height:1.6;color:#333333;">
      <p style="margin:0 0 16px;">
        Signing up was the easy part, so here is what you actually signed up for.
      </p>
      <p style="margin:0 0 16px;">
        This program works on three things at the same time, because they do not
        come apart: handling what is in your head, carrying the responsibilities
        you already have, and getting your body right. Most programs pick one of
        the three. That is why most programs do not hold.
      </p>
      <p style="margin:0 0 16px;">
        You start as a <strong>Persistent Wolverine</strong>. Everybody does. From
        there you earn your way up to Resilient Wolf, then Relentless Rhino, then
        Apex Elephant. Nobody hands you a tier. You log the work and the work
        moves you.
      </p>
    </td>
  </tr>

  <tr>
    <td style="padding:4px 28px 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="background:#faf6f5;border-left:3px solid #c0564a;border-radius:6px;">
        <tr><td style="padding:16px 18px;font-size:16px;line-height:1.7;color:#333333;">
          <strong style="color:#1a1a1a;">Three things to do today</strong><br />
          1. Log one workout<br />
          2. Run one wellness tool<br />
          3. Set your habits and check one off
        </td></tr>
      </table>
    </td>
  </tr>

  <tr>
    <td style="padding:16px 28px 4px;font-size:16px;line-height:1.6;color:#333333;">
      <p style="margin:0;">Do that today and you have started.</p>
    </td>
  </tr>

  <tr>
    <td align="center" style="padding:20px 28px 8px;">
      <a href="${APP_URL}"
         style="display:inline-block;background:#c0564a;color:#ffffff;text-decoration:none;
                font-size:16px;font-weight:600;padding:13px 34px;border-radius:8px;">
        Open the app
      </a>
    </td>
  </tr>

  <tr>
    <td style="padding:16px 28px 28px;font-size:16px;line-height:1.6;color:#333333;">
      <p style="margin:0 0 18px;">I am going on this with you.</p>
      <p style="margin:0;font-weight:600;color:#1a1a1a;">John Pettiford</p>
      <p style="margin:2px 0 0;font-size:13px;color:#777777;">
        NASM-CPT, PES, CES, FNS, CWC<br />Be The Beast
      </p>
    </td>
  </tr>

  <tr>
    <td style="padding:16px 28px;background:#fafafa;font-size:12px;line-height:1.6;color:#999999;">
      You are getting this because an account was created with this address at
      Be The Beast. Be The Beast is a training and wellness program. It is not
      medical or mental health treatment.
    </td>
  </tr>

</table>

</td></tr>
</table>
</body>
</html>`;
}

/* The greeting uses a first name only. "Welcome, John Pettiford" reads
   like a utility bill.

   Casing gets tidied, but only in the two cases where the person
   clearly did not type what they meant to see: all lowercase, because
   they were typing fast, and ALL CAPS, because caps lock was on or the
   form felt like a form. Anything with deliberate internal capitals is
   left exactly as entered. McDonald, DeAndre, LaKeisha and van Dyke are
   choices, and "correcting" someone's own name is worse than printing
   it as they typed it. */
function tidyFirstName(raw) {
  const first = String(raw || "").trim().split(/\s+/)[0] || "";
  if (!first) return "Friend";

  const isAllUpper = first === first.toUpperCase() && /[A-Z]/.test(first);
  const isAllLower = first === first.toLowerCase() && /[a-z]/.test(first);
  if (!isAllUpper && !isAllLower) return first;

  /* Split on the hyphen so Mary-Kate does not come back as Mary-kate. */
  return first
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1).toLowerCase() : part))
    .join("-");
}

function buildWelcomeEmail(name) {
  const firstName = tidyFirstName(name);
  return {
    subject: `${firstName}, you're in. Welcome to Be The Beast.`,
    html: html(firstName),
    text: text(firstName),
  };
}

module.exports = { buildWelcomeEmail };

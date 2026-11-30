// Emails each new lead to the studio inbox through FormSubmit (no account or key).
// The first ever submission sends an activation email to the inbox: click
// "Activate Form" once, and every message after that arrives as an email.
export async function sendLeadEmail(to, lead) {
  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `New lead: ${lead.name} (${lead.project_type})`,
      _replyto: lead.email,
      _template: 'table',
      _captcha: 'false',
      Name: lead.name,
      Email: lead.email,
      'Project type': lead.project_type,
      Budget: lead.budget,
      'Instagram / website': lead.brand_link || '-',
      Message: lead.message,
    }),
  });
  if (!res.ok) throw new Error(`FormSubmit: ${res.status}`);
  const data = await res.json().catch(() => ({}));
  if (data.success === false || data.success === 'false') throw new Error(data.message || 'FormSubmit failed');
}

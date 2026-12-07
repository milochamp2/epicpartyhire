/**
 * HTML email for website enquiries: each label in a pale blue band, the answer beneath it.
 * Questions the customer left blank are not shown.
 * Files starting with "_" in /api are not deployed as endpoints by Vercel.
 *
 * Built for email clients: table layout, inline styles, 600px max width,
 * no web fonts, no CSS that Outlook/Gmail strip. Every value is HTML-escaped.
 */

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

// Business contact details shown at the bottom of every enquiry email.
const BUSINESS = {
  name: 'EPIC Party Hire Melbourne',
  mainPhone: { label: '1800 463 742', tel: '1800463742' },
  owners: [
    { name: 'Cardez', label: '0404 875 801', tel: '+61404875801' },
    { name: 'Spock', label: '0417 308 645', tel: '+61417308645' },
    { name: 'Millsy', label: '0468 937 636', tel: '+61468937636' },
  ],
  email: 'melbourne@epicpartyhire.com.au',
  web: 'epicpartyhire.com.au',
};

const FONT = 'Arial,Helvetica,sans-serif';
const LINK = 'color:#1a56c4;text-decoration:underline;';

// 2027-01-23 -> 23/01/2027
export function formatEventDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return match ? `${match[3]}/${match[2]}/${match[1]}` : '';
}

// 17:05 -> 05:05 pm
export function formatTime(value) {
  const match = /^(\d{2}):(\d{2})$/.exec(value || '');
  if (!match) return '';
  const hour = Number(match[1]);
  return `${String(hour % 12 || 12).padStart(2, '0')}:${match[2]} ${hour < 12 ? 'am' : 'pm'}`;
}

export function buildSubject(f) {
  const more = f.products.length > 1 ? ` + ${f.products.length - 1} more` : '';
  const parts = [`New enquiry: ${f.products[0] || 'Party hire'}${more}`];
  if (f.name) parts.push(f.name);
  const date = formatEventDate(f.date);
  if (date) parts.push(date);
  return parts.join(' · ').slice(0, 180);
}

// One list drives both the HTML and plain-text versions, so they always match.
const answers = (f) => [
  ['Full Name', f.name],
  ['Email', f.email, 'email'],
  ['Phone', f.phone, 'phone'],
  ['Event Address', f.address, 'address'],
  ['Event Date', formatEventDate(f.date)],
  ['Start Time', formatTime(f.startTime)],
  ['Event Type', f.eventType],
  ['Products', f.products.length ? f.products : '', 'list'],
  ['Slushie Machine Package', f.slushiePackage],
  ['First Flavour Options', f.flavour1],
  ['Second Flavour Options', f.flavour2],
  ['For delivery, is there an access point without stairs?', f.noStairs],
  ['Please describe access to the site for delivery', f.access],
  ['Message / Comments', f.notes, 'multiline'],
].filter(([, value]) => value);

const mapUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export function buildText(f) {
  return [
    ...answers(f).flatMap(([label, value, type]) => [
      label,
      ...(type === 'list' ? value.map((v) => `  - ${v}`) : [`  ${value.replace(/\n/g, '\n  ')}`]),
      ...(type === 'address' ? [`  Map: ${mapUrl(value)}`] : []),
      '',
    ]),
    '---',
    BUSINESS.name,
    `Main line: ${BUSINESS.mainPhone.label}`,
    ...BUSINESS.owners.map((o) => `${o.name}: ${o.label}`),
    BUSINESS.email,
    BUSINESS.web,
    '',
    'Reply to this email to respond to the customer directly.',
  ].join('\n');
}

function renderValue(value, type) {
  const e = escapeHtml;
  switch (type) {
    case 'email': return `<a href="mailto:${e(encodeURIComponent(value).replace('%40', '@'))}" style="${LINK}">${e(value)}</a>`;
    case 'phone': return `<a href="tel:${e(value.replace(/[^\d+]/g, ''))}" style="color:#222222;text-decoration:none;">${e(value)}</a>`;
    case 'address': return `${e(value)}<br><a href="${e(mapUrl(value))}" style="${LINK}">Map It</a>`;
    case 'list': return `<ul style="margin:4px 0;padding:0 0 0 24px;">${value.map((v) => `<li style="margin:0 0 4px;">${e(v)}</li>`).join('')}</ul>`;
    case 'multiline': return e(value).replace(/\n/g, '<br>');
    default: return e(value);
  }
}

export function buildHtml(f, { logoUrl, siteUrl }) {
  const e = escapeHtml;
  const rows = answers(f).map(([label, value, type]) => `
          <tr><td bgcolor="#EAF2FA" style="padding:7px 10px;background:#EAF2FA;font:700 14px/1.5 ${FONT};color:#222222;">${e(label)}</td></tr>
          <tr><td style="padding:8px 10px 10px 36px;background:#ffffff;font:400 14px/1.6 ${FONT};color:#222222;word-break:break-word;">${renderValue(value, type)}</td></tr>`).join('');
  const call = (label, tel) => `<a href="tel:${e(tel)}" style="color:#222222;text-decoration:none;white-space:nowrap;">${e(label)}</a>`;

  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${e(buildSubject(f))}</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td style="padding:12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;border:1px solid #dfe5eb;">${rows}
        </table>

        <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:20px;">
          <tr>
            <td style="padding:0 16px 0 0;vertical-align:top;"><a href="${e(siteUrl)}"><img src="${e(logoUrl)}" width="110" alt="EPIC Party Hire" style="display:block;border:0;width:110px;height:auto;"></a></td>
            <td style="vertical-align:top;font:400 13px/1.7 ${FONT};color:#555555;">
              <strong style="color:#222222;">${e(BUSINESS.name)}</strong><br>
              Main line ${call(BUSINESS.mainPhone.label, BUSINESS.mainPhone.tel)}<br>
              ${BUSINESS.owners.map((o) => `${e(o.name)} ${call(o.label, o.tel)}`).join('<br>\n              ')}
            </td>
          </tr>
        </table>
        <p style="margin:14px 0 0;font:400 12px/1.6 ${FONT};color:#666666;">Reply to this email to respond to the customer directly.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

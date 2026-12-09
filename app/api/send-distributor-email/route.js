// app/api/send-distributor-email/route.js
export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

// Applications always go to the company inbox. The recipient and subject are
// fixed here on the server: accepting them from the request would let anyone
// use the company mail server to send arbitrary email.
const RECIPIENT = 'info@lakecement.co.tz';

const FIELDS = {
  firmName: { label: 'Firm Name', max: 120, required: true },
  address: { label: 'Address', max: 200 },
  area: { label: 'Area', max: 100 },
  city: { label: 'City', max: 100 },
  poBox: { label: 'P.O. Box', max: 40 },
  contactPerson: { label: 'Contact Person', max: 120, required: true },
  contactNumber: { label: 'Contact Number', max: 40, required: true },
  email: { label: 'Email', max: 160, required: true },
};

const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const PHONE_RE = /^[+\d][\d\s()-]{5,}$/;

// Best-effort throttle per server instance: 5 submissions per IP per 10 minutes.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Strip control characters (including CR/LF, which could inject mail headers).
const clean = (value, max) =>
  String(value ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill the "website" field.
  if (data && typeof data.website === 'string' && data.website.trim() !== '') {
    return NextResponse.json({ message: 'Email sent successfully' }, { status: 200 });
  }

  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json({ message: 'Too many requests, please try again later' }, { status: 429 });
  }

  const values = {};
  for (const [key, { max, required }] of Object.entries(FIELDS)) {
    values[key] = clean(data?.[key], max);
    if (required && !values[key]) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }
  }
  if (!EMAIL_RE.test(values.email) || !PHONE_RE.test(values.contactNumber)) {
    return NextResponse.json({ message: 'Invalid email or phone number' }, { status: 400 });
  }

  const rows = Object.entries(FIELDS)
    .map(([key, { label }]) => `<tr><td>${label}</td><td>${escapeHtml(values[key])}</td></tr>`)
    .join('');
  const textRows = Object.entries(FIELDS)
    .map(([key, { label }]) => `${label}: ${values[key]}`)
    .join('\n');

  const html = `<!DOCTYPE html>
<html>
  <head>
    <style>
      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      h1 { color: #f97316; margin-bottom: 20px; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background-color: #f2f2f2; }
      .footer { margin-top: 30px; font-size: 12px; color: #666; }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>New Distributor Application</h1>
      <p>A new distributor application has been submitted with the following details:</p>
      <table><tr><th>Field</th><th>Information</th></tr>${rows}</table>
      <p>Please contact the applicant to proceed with the distributor application process.</p>
      <div class="footer"><p>This email was sent automatically from the Nyati Cement website distribution form.</p></div>
    </div>
  </body>
</html>`;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_SERVER_HOST,
      port: Number(process.env.EMAIL_SERVER_PORT),
      secure: process.env.EMAIL_SERVER_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_SERVER_USER,
        pass: process.env.EMAIL_SERVER_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: RECIPIENT,
      replyTo: values.email,
      subject: `Distributor Application: ${values.firmName}`,
      html,
      text: `New Distributor Application\n\n${textRows}\n\nPlease contact the applicant to proceed with the distributor application process.`,
    });

    return NextResponse.json({ message: 'Email sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error sending distributor email:', error);
    return NextResponse.json({ message: 'Failed to send email' }, { status: 500 });
  }
}

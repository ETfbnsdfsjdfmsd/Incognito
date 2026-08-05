import { SITE_URL } from '@/lib/env';

interface Layout {
  preheader: string;
  heading: string;
  body: string;
  cta?: { label: string; href: string };
  footerNote?: string;
}

/**
 * Hand-written HTML rather than a component library: email clients are hostile
 * to modern CSS, and a single table-based layout we control end to end is far
 * less likely to render badly on the Outlook and Gmail-app clients our
 * customers actually use.
 */
function layout({ preheader, heading, body, cta, footerNote }: Layout): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<span style="display:none;font-size:1px;color:#f5f7fa;">${preheader}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fa;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e4e7eb;">
<tr><td style="background:#1f2933;padding:20px 28px;">
<span style="color:#f0b429;font-size:19px;font-weight:700;letter-spacing:-0.3px;">SiteSafe AI</span>
</td></tr>
<tr><td style="padding:32px 28px;">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#1f2933;">${heading}</h1>
<div style="font-size:15px;line-height:1.65;color:#3e4c59;">${body}</div>
${
  cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 4px;"><tr><td style="background:#f0b429;border-radius:8px;">
<a href="${cta.href}" style="display:inline-block;padding:13px 26px;color:#1f2933;font-weight:700;font-size:15px;text-decoration:none;">${cta.label}</a>
</td></tr></table>`
    : ''
}
${footerNote ? `<p style="margin:24px 0 0;font-size:13px;color:#7b8794;">${footerNote}</p>` : ''}
</td></tr>
<tr><td style="padding:20px 28px;background:#f5f7fa;border-top:1px solid #e4e7eb;font-size:12px;color:#7b8794;line-height:1.6;">
SiteSafe AI — AI-assisted site safety documents for Australian trades.<br>
Documents produced are drafts for review by a competent person and do not constitute legal or safety advice.<br>
<a href="${SITE_URL}/dashboard/settings" style="color:#7b8794;">Email preferences</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

export interface EmailTemplate {
  subject: string;
  html: string;
}

export const templates = {
  welcome: (name: string | null): EmailTemplate => ({
    subject: 'Your first SWMS takes about 90 seconds',
    html: layout({
      preheader: 'Here is how to get your first document out today.',
      heading: `Welcome${name ? `, ${name.split(' ')[0]}` : ''}`,
      body: `<p>You have three documents on the house — no card needed.</p>
<p>The fastest way to see whether this is worth paying for is to generate a SWMS for a job you are actually quoting or starting this week. Type the job the way you would explain it to a new apprentice. That is genuinely all the detail we need.</p>
<p>Everything comes out as a branded PDF with your business name and ABN on it, ready for the builder's file.</p>`,
      cta: { label: 'Create your first document', href: `${SITE_URL}/dashboard/new` },
      footerNote: 'Reply to this email if you get stuck — it comes straight to me.',
    }),
  }),

  firstDocument: (title: string): EmailTemplate => ({
    subject: 'Your document is ready',
    html: layout({
      preheader: 'Review it, sign it, send it.',
      heading: 'That is one down',
      body: `<p><strong>${title}</strong> is in your library.</p>
<p>Before you send it to the builder: read the review notes at the bottom. That section lists everything we could not know about your site — access arrangements, emergency contacts, which tickets your crew actually hold. Fill those in and the document is done.</p>
<p>A SWMS still needs a competent person to review and sign it. We get you to the last 10%, not past it.</p>`,
      cta: { label: 'Open your library', href: `${SITE_URL}/dashboard/documents` },
    }),
  }),

  trialEndingSoon: (daysLeft: number): EmailTemplate => ({
    subject: `Your trial ends in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`,
    html: layout({
      preheader: 'Keep your documents and keep generating.',
      heading: `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left on your trial`,
      body: `<p>Your documents stay in your library either way — nothing gets deleted.</p>
<p>But once the trial ends you will not be able to generate new ones, and the next time a builder asks for a SWMS on a Sunday night you will be back to editing a Word template.</p>
<p>Solo is $39/month for ten documents. One job that would otherwise cost you a $150 consultant template covers it four times over.</p>`,
      cta: { label: 'See plans', href: `${SITE_URL}/pricing` },
    }),
  }),

  trialExpired: (): EmailTemplate => ({
    subject: 'Your trial has ended (your documents are still here)',
    html: layout({
      preheader: 'Pick a plan whenever you need the next document.',
      heading: 'Trial finished',
      body: `<p>Everything you generated is still in your library and always will be.</p>
<p>If you are not ready for a monthly plan, there is a five-document pack for $29 that never expires. Use it the next time a builder asks for paperwork at short notice.</p>`,
      cta: { label: 'Choose a plan', href: `${SITE_URL}/pricing` },
    }),
  }),

  abandonedCheckout: (): EmailTemplate => ({
    subject: 'Something go wrong at checkout?',
    html: layout({
      preheader: 'Two clicks and you are back where you left off.',
      heading: 'You were one step away',
      body: `<p>You started signing up and did not finish. If something broke, tell me what happened and I will fix it.</p>
<p>If you were just weighing it up: every plan is month to month, you can cancel from your dashboard in two clicks, and there is no lock-in contract.</p>`,
      cta: { label: 'Finish signing up', href: `${SITE_URL}/pricing` },
    }),
  }),

  paymentFailed: (): EmailTemplate => ({
    subject: 'Your payment did not go through',
    html: layout({
      preheader: 'Update your card to restore access.',
      heading: 'Payment declined',
      body: `<p>Your last payment failed, usually an expired card or a bank block on recurring payments.</p>
<p>Document generation is paused until it clears. Your library is untouched.</p>`,
      cta: { label: 'Update payment method', href: `${SITE_URL}/dashboard/billing` },
    }),
  }),

  subscriptionStarted: (planName: string): EmailTemplate => ({
    subject: `You're on ${planName}`,
    html: layout({
      preheader: 'Receipts and plan changes live in your billing page.',
      heading: `Welcome to ${planName}`,
      body: `<p>Payment went through and your account is active.</p>
<p>One thing worth doing now: add your logo and ABN in settings. Documents that come out looking like your business get waved through by builders; documents that look like a generic template get questioned.</p>`,
      cta: { label: 'Add your details', href: `${SITE_URL}/dashboard/settings` },
    }),
  }),

  referralRewarded: (referredName: string, rewardAud: number): EmailTemplate => ({
    subject: `You just earned $${rewardAud} credit`,
    html: layout({
      preheader: 'Someone you referred subscribed.',
      heading: 'Referral paid out',
      body: `<p>${referredName} subscribed using your link, so $${rewardAud} credit has been applied to your account. It comes off your next invoice automatically.</p>
<p>There is no cap on this. Every subbie you send over earns the same.</p>`,
      cta: { label: 'Grab your link', href: `${SITE_URL}/dashboard/referrals` },
    }),
  }),

  winBack: (): EmailTemplate => ({
    subject: 'We rebuilt the bit you did not like',
    html: layout({
      preheader: 'Two months at half price if you want another look.',
      heading: 'Worth another look?',
      body: `<p>You cancelled a while back. Since then we have added toolbox talks, a sign-off register, and much better control detail on high-risk work.</p>
<p>If the reason you left was the output quality, it is a genuinely different product now. Use code <strong>COMEBACK50</strong> for 50% off two months.</p>`,
      cta: { label: 'Reactivate', href: `${SITE_URL}/pricing` },
    }),
  }),
};

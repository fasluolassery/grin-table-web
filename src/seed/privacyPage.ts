import type { Payload } from 'payload'

/**
 * REQ-102 (Q246a): a plain-English starting draft, written on 10 Dec 2026 from what the site
 * actually does, checked in the code: the enquiry form's fields (collections/Enquiries.ts),
 * the one-way connection code for the hourly limit (REQ-071), no visitor cookies or browser
 * storage, fonts served by the site, and only links (no embeds) to Google Maps and Instagram.
 * It is saved as a draft: it goes live only when the owner or the client publishes it.
 */
export const PRIVACY_DRAFT = {
  title: 'Privacy',
  summary: 'What Grin Table collects through this website, why, and how to ask us about it.',
  parts: [
    {
      heading: 'What we collect',
      text: 'This website collects information only when you send an enquiry. The form asks for your name, your mobile number and details of your event: the type of event, the date, the number of guests, the occasion, the venue or area, and your answers to any extra questions on the form.\n\nWe also keep a one-way code made from your internet connection. It can’t be turned back into your connection. We use it only to stop more than five enquiries an hour coming from one place.',
    },
    {
      heading: 'How we use it',
      text: 'Our events team uses your details to reply to your enquiry and to plan your event with you.',
    },
    {
      heading: 'Who can see it',
      text: 'Your enquiry is kept in this website’s admin system. Only Grin Table staff with an account can see it.',
    },
    {
      heading: 'How long we keep it',
      text: 'Enquiries are kept until our staff delete them.',
    },
    {
      heading: 'Cookies',
      text: 'This website sets no cookies for visitors and stores nothing in your browser. It has no advertising or tracking tools, and its fonts come from this website, not another company.',
    },
    {
      heading: 'Other websites',
      text: 'Links to Google Maps and Instagram open those websites, which have their own privacy rules. Nothing goes to them unless you tap one of those links.',
    },
    {
      heading: 'Questions',
      text: 'To see, correct or delete what you sent us, call us on the number at the foot of this page.',
    },
  ],
}

/** Saves the draft into an empty privacy page; a page with any heading is left alone. */
export async function seedPrivacyPage(payload: Payload): Promise<'added' | 'skipped'> {
  const page = await payload.findGlobal({ slug: 'privacy-page', depth: 0, draft: true })
  if (page.title) return 'skipped'
  await payload.updateGlobal({
    slug: 'privacy-page',
    draft: true,
    data: { ...PRIVACY_DRAFT, _status: 'draft' },
  })
  return 'added'
}

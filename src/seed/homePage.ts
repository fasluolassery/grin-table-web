import type { Payload } from 'payload'

/**
 * ADR-0050 Q108a: the words on Jafer's live home page v14
 * (docs/inputs/2026-12-09-home-page-v14.md), read on 9 Dec 2026.
 * Pictures and videos come later, with the v14 import (Q110a).
 */
export const V14_HOME_PAGE = {
  hero: {
    headline: 'Every meal is a memory.',
    intro:
      'Malabar specials, Arabic grills, North Indian curries and South Indian classics, served at the largest table in Malabar.',
    primaryButton: { label: 'See the menu', link: '/#dishes' },
    secondaryButton: { label: 'Catering & banquets', link: '/#events' },
  },
  dishes: { label: 'From the kitchen', heading: 'Signature dishes' },
  restaurant: {
    label: 'Indoors and out',
    heading: 'The Restaurant',
    intro:
      'Welcome to GrinTable, the largest culinary landmark in Malabar. We cook to create memories, start conversations and make ordinary days feel special.',
  },
  events: {
    label: 'Catering & Banquets',
    heading: 'Our kitchen, at your venue',
    catering: {
      heading: 'Catering',
      text: 'Weddings, family functions and office gatherings, catered from the same Malabar, Arabic and Indian menus we serve at GrinTable.',
      facts: [
        { label: 'Menus', value: 'Set and custom menus' },
        { label: 'Area', value: 'Perinthalmanna' },
      ],
    },
    banquets: {
      heading: 'Birthdays, engagements and company dinners',
      text: 'A menu planned around your guests, in a hall made for long tables.',
    },
    photosHeading: 'More from our events',
  },
  enquiry: {
    heading: 'Send an enquiry',
    intro: 'Share the basics and our events team will call you back.',
  },
  team: {
    label: 'The team',
    heading: 'The people behind the table',
    intro:
      'From the charcoal grill to the dessert counter, meet the cooks, servers and hosts who run GrinTable every day.',
  },
  careers: {
    label: 'Careers',
    heading: 'Work at GrinTable',
    text: 'If you would like to work with us, call and we will tell you what is open.',
    button: { label: 'Work with GrinTable', link: 'tel:+919526448899' },
  },
  // REQ-089: v15's page title, description and link preview (Q149a)
  seo: {
    title: 'GrinTable, Perinthalmanna · Malabar, Arabic and Indian dining',
    description:
      'GrinTable by Castle Restaurants, Central Plaza, Bypass Road, Perinthalmanna. Malabar specials, Arabic grills and Indian curries. Enquire about catering and banquets.',
    shareTitle: 'GrinTable · Every meal is a memory',
    shareDescription: 'Malabar specials, Arabic grills and Indian curries in Perinthalmanna.',
  },
}

type Section = keyof typeof V14_HOME_PAGE

/**
 * REQ-063: fills each section whose heading (or the hero's headline) is still empty,
 * so it never overwrites an editor's words.
 */
export const seedHomePage = async (payload: Payload) => {
  const page = (await payload.findGlobal({ slug: 'home-page', depth: 0 })) as unknown as Record<
    Section,
    Record<string, unknown> | undefined
  >
  const added: Section[] = []
  const data: Record<string, unknown> = {}
  for (const section of Object.keys(V14_HOME_PAGE) as Section[]) {
    const current = page[section] ?? {}
    const key = section === 'hero' ? 'headline' : section === 'seo' ? 'title' : 'heading'
    if (current[key]) {
      data[section] = current
    } else {
      data[section] = { ...current, ...structuredClone(V14_HOME_PAGE[section]) }
      added.push(section)
    }
  }
  if (added.length) await payload.updateGlobal({ slug: 'home-page', data })
  return { added }
}

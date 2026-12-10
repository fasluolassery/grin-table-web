import type { Payload } from 'payload'

import { type NewBlock } from '@/lib/blocks'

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
    // REQ-094: v15's two, a filled button and a text link
    buttons: [
      { label: 'See the menu', link: '/#dishes', style: 'filled' },
      { label: 'Catering & banquets', link: '/#events', style: 'text' },
    ],
  },
  // REQ-097 (ADR-0061 S1): v15's sections, as blocks in v15's order
  sections: [
    {
      blockType: 'dishes',
      anchor: 'dishes',
      label: 'From the kitchen',
      heading: 'Signature dishes',
    },
    {
      blockType: 'restaurant',
      anchor: 'restaurant',
      label: 'Indoors and out',
      heading: 'The Restaurant',
      intro:
        'Welcome to GrinTable, the largest culinary landmark in Malabar. We cook to create memories, start conversations and make ordinary days feel special.',
    },
    {
      blockType: 'events',
      anchor: 'events',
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
    {
      blockType: 'enquiry',
      anchor: 'enquiry',
      heading: 'Send an enquiry',
      intro: 'Share the basics and our events team will call you back.',
    },
    {
      blockType: 'team',
      anchor: 'team',
      label: 'The team',
      heading: 'The people behind the table',
      intro:
        'From the charcoal grill to the dessert counter, meet the cooks, servers and hosts who run GrinTable every day.',
    },
    {
      blockType: 'careers',
      anchor: 'careers',
      label: 'Careers',
      heading: 'Work at GrinTable',
      text: 'If you would like to work with us, call and we will tell you what is open.',
      buttons: [{ label: 'Work with GrinTable', link: 'tel:+919526448899', style: 'filled' }],
    },
  ] satisfies NewBlock[] as NewBlock[],
  // REQ-089: v15's page title, description and link preview (Q149a)
  seo: {
    title: 'GrinTable, Perinthalmanna · Malabar, Arabic and Indian dining',
    description:
      'GrinTable by Castle Restaurants, Central Plaza, Bypass Road, Perinthalmanna. Malabar specials, Arabic grills and Indian curries. Enquire about catering and banquets.',
    shareTitle: 'GrinTable · Every meal is a memory',
    shareDescription: 'Malabar specials, Arabic grills and Indian curries in Perinthalmanna.',
  },
}

type Part = keyof typeof V14_HOME_PAGE

/**
 * REQ-063, REQ-097: fills the hero, the sections and Search & sharing, each only while it
 * is still empty, so it never overwrites an editor's work.
 */
export const seedHomePage = async (payload: Payload) => {
  const page = await payload.findGlobal({ slug: 'home-page', depth: 0 })
  const added: Part[] = []
  const data: Record<string, unknown> = {}
  if (!page.hero?.headline) {
    data.hero = { ...page.hero, ...structuredClone(V14_HOME_PAGE.hero) }
    added.push('hero')
  }
  if (!page.sections?.length) {
    data.sections = structuredClone(V14_HOME_PAGE.sections)
    added.push('sections')
  }
  if (!page.seo?.title) {
    data.seo = { ...page.seo, ...structuredClone(V14_HOME_PAGE.seo) }
    added.push('seo')
  }
  // REQ-098: what the seed writes goes live.
  if (added.length)
    await payload.updateGlobal({ slug: 'home-page', data: { ...data, _status: 'published' } })
  return { added }
}

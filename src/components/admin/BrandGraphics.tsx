import { PayloadIcon, PayloadLogo } from '@payloadcms/ui/shared'
import type { Payload } from 'payload'

import { type BrandLogos, getBrandLogos } from './brandLogos'

/** Both logos are rendered; custom.scss shows the one for the admin's light or dark mode (Q90a). */
const Themed = ({ logos, place }: { logos: BrandLogos; place: 'login' | 'nav' }) => (
  <span className={`brand-logo brand-logo--${place}`}>
    {/* eslint-disable-next-line @next/next/no-img-element -- uploaded SVG or PNG, any size */}
    <img className="brand-logo__light" src={logos.light!.url} alt={logos.light!.alt} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="brand-logo__dark" src={logos.dark!.url} alt={logos.dark!.alt} />
  </span>
)

/** Sign-in page logo (ADR-0046 Q88a). Falls back to Payload's logo until one is uploaded. */
export const BrandLogo = async ({ payload }: { payload: Payload }) => {
  const logos = await getBrandLogos(payload)
  return logos.light ? <Themed logos={logos} place="login" /> : <PayloadLogo />
}

/** Logo at the top of the menu (ADR-0046 Q88a). Falls back to Payload's icon. */
export const BrandIcon = async ({ payload }: { payload: Payload }) => {
  const logos = await getBrandLogos(payload)
  return logos.light ? <Themed logos={logos} place="nav" /> : <PayloadIcon />
}

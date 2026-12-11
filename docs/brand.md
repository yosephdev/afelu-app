# Afelu brand system

## Core positioning

**Brand:** Afelu
**Primary promise:** AI that speaks your language.
**Descriptor:** The AI companion for Tigrinya and Amharic.

Afelu should feel warm, capable and locally aware. It should not look like a
generic chatbot, a government service or a novelty “African AI” product.

## Product architecture

| Product | Role | Recommended location |
| --- | --- | --- |
| Afelu | Multilingual consumer AI companion | `afelu.com` and `afelu.com/chat` |
| Afelu Workflows | Proof-first AI workflow marketplace | `workflows.afelu.com` |
| Afelu Studio | Future agent builder for organizations | `studio.afelu.com` when ready |

The companion is the master product. Workflows and Studio are extensions, not
equal messages on the main homepage.

## Visual identity

The mark combines a conversation shape with the letter **A**. The speech tail
represents dialogue; the gold letter represents clarity and useful knowledge.
It must remain simple enough to work as a 16-pixel browser icon.

### Colours

| Name | Hex | Use |
| --- | --- | --- |
| Afelu Emerald | `#073D32` | Primary mark, buttons, navigation |
| Living Emerald | `#0D6B55` | Hover states and supporting accents |
| Afelu Gold | `#F5C451` | The A, highlights and moments of optimism |
| Warm Cream | `#F6F3E8` | Brand backgrounds |

### Assets

- `/public/brand/afelu-mark.svg` — standalone symbol
- `/public/brand/afelu-logo.svg` — horizontal logo
- `/public/brand/exports/afelu-mark-transparent-1024.png` — transparent
  high-resolution standalone mark
- `/public/brand/exports/afelu-mark-transparent-512.png` — transparent social
  and directory avatar
- `/public/brand/exports/afelu-mark-producthunt-240.png` — Product Hunt
  thumbnail on the warm cream brand background
- `/app/icon.tsx` — browser/app icon
- `/app/apple-icon.tsx` — iOS home-screen icon
- `/app/opengraph-image.tsx` — social sharing image

Do not recolour the gold A, stretch the mark, place it on visually noisy
backgrounds or replace it with a map/globe symbol.

## Voice

- Warm, direct and respectful.
- Confident without claiming perfect accuracy.
- Clear about supported languages and limitations.
- Use “The AI companion for Tigrinya and Amharic” as context, not as a slogan in every
  surface.
- Never imply all African users, languages or cultures are the same.

## Marketplace migration

1. Export or preserve the current marketplace routes and listing data.
2. Deploy the marketplace at `workflows.afelu.com` and verify authentication,
   checkout, webhooks, email links, and canonical URLs there.
3. Add a permanent redirect from `afelu.com/workflows` to the marketplace
   subdomain.
4. Update Product Hunt and external listings to describe the original launch as
   **Afelu Workflows**.
5. Keep existing page titles and slugs where possible to preserve indexed links.
6. Do not launch Afelu Studio until it has a working product and distinct
   customer journey.

## Pre-launch brand checks

- Test pronunciation and associations with native Amharic and Tigrinya speakers.
- Check the Afelu word mark in relevant trademark databases and app stores.
- Reserve matching social handles where practical.
- Verify every icon on light/dark browser chrome and real mobile home screens.

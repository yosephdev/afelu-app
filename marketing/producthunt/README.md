# Afelu Product Hunt relaunch kit

## Product listing

- **Name:** Afelu
- **Tagline:** Africa's multilingual AI companion
- **URL:** `https://afelu.com`
- **Pricing:** Free

**Description**

> Chat, learn, write, and build in English, Amharic, Tigrinya, Swahili,
> Yoruba, Hausa, and isiZulu. Free to try, with no sign-up required.

## Thumbnail

Upload:

`public/brand/exports/afelu-mark-producthunt-240.png`

The file is 240 × 240 pixels, matching Product Hunt's recommended square
thumbnail size.

## Gallery order

Upload these 1270 × 760 images in order:

1. `public/marketing/producthunt/01-ai-that-speaks-your-language.png`
2. `public/marketing/producthunt/02-real-multilingual-conversation.png`
3. `public/marketing/producthunt/03-three-practical-use-cases.png`
4. `public/marketing/producthunt/04-seven-languages-feedback.png`

## Demo video

File:

`public/marketing/producthunt/afelu-producthunt-demo-38s.mp4`

The demo is 38 seconds, 1270 × 760, H.264 MP4, captioned, and intentionally
silent so it works without sound. It shows:

1. Afelu's multilingual promise
2. An English coffee-business planning prompt and answer
3. A switch to Kiswahili
4. A Kiswahili study-planning prompt and answer
5. A direct call to try Afelu at `afelu.com`

Product Hunt accepts YouTube URLs for gallery videos. Upload this MP4 to
YouTube as an unlisted or public video, confirm it is not private, and paste
the full YouTube URL into the Product Hunt launch form.

## Relaunch explanation

> The original Afelu was an AI workflow marketplace. We have rebuilt Afelu as
> a substantially different product: a direct multilingual AI companion for
> African voices and everyday work. It now offers a new chat experience,
> language-aware responses across seven languages, a rebuilt backend, and a
> new Cloudflare deployment. The marketplace has moved to Afelu Workflows at
> workflows.afelu.com.

## Regenerating the images and video storyboard

Run:

```bash
node scripts/generate-producthunt-assets.mjs
```

The script regenerates the four gallery PNGs and the ten video storyboard
frames. The committed MP4 is the reviewed launch deliverable.

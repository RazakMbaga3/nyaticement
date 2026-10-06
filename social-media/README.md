# Nyati Cement — LinkedIn assets

Designed, ready-to-publish LinkedIn content for the Lake Cement Ltd company page.
These are **content assets only** — nothing here is part of the website build.

## Audience

LinkedIn maps to a single Nyati audience: **Projects** — construction firms, civil
engineers, architects, quantity surveyors, government infrastructure agencies.
The register is technical and evidence-led. Dealer and fundi content belongs on
WhatsApp, not here.

## Layout

```
templates/brand.css   shared brand system (tokens, type, components)
carousels/            multi-panel posts, 1080x1350 per panel
posters/              single-image posts, 1200x627
captions/             publish-ready copy, alt text, and source citations
out/                  rendered PNGs
```

## Rendering

Assets are plain HTML/CSS at exact pixel dimensions. To re-render after an edit,
from the repo root:

```bash
node social-media/render.js
```

Each `.slide` / `.poster` element is screenshotted to `out/`. For a carousel,
upload the panels to LinkedIn as a single PDF in order.

## Brand rules enforced here

- Navy `#173158`, Orange `#F49545`, Green `#239557`
- Futura XBlk BT headlines, Myriad Pro body (with web-safe fallbacks)
- **Never white text on the brand orange** — it measures 2.27:1 and fails WCAG AA.
  Navy on orange is 5.71:1. The `.chip` component is the compliant pairing, and the
  product packaging itself uses navy-on-orange.
- Tagline `HUSHIKA HARAKA HUDUMU ZAIDI` always in full caps
- Logo clearspace: at least the height of the "N" on every side

## Evidence policy

Every factual claim on a slide traces to this repo, and each caption file lists its
sources. Two standing cautions:

1. **TBS test reports** (`public/docs/RENEWED DOCS/`) state they may not be published
   other than in full without written approval from the TBS Director General. Cite
   *that* independent testing happened against TZS 727:2018 — do not reproduce their
   results tables or quote MPa figures without that approval.
2. **Project imagery**: `products/nyereredam.jpg` is a CGI render, and nothing in the
   repo substantiates a Nyati supply relationship for it or for the BRT image. Both are
   excluded from these assets pending confirmation.

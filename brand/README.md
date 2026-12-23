# Miller Enterprise brand files

Orange `#E8602C` · near-black `#1A1A18` · cream `#F5F1E8` · fonts: Inter Tight, Inter, IBM Plex Mono.

## logo/
| File | Use |
| --- | --- |
| miller-mark-transparent.png | The face alone, 1024×1024, no background |
| miller-mark-on-white.png / -on-cream.png | The face on white or cream |
| miller-mark-white-on-orange.png | White face on orange, for dark or busy places |
| miller-logo-transparent.png / -on-white.png / -on-ink.png | Face + "Miller ENTERPRISE", 1600×560 |
| miller-mark.svg | The face as a vector, for print and any size |

## social/
| File | Where | Size |
| --- | --- | --- |
| profile-picture-on-white.png (or -on-cream) | Facebook, Instagram and LinkedIn profile picture / company logo | 1080×1080; the face sits inside the circle crop |
| facebook-cover.png | Facebook page cover | 1640×624: "Miller's Planet, 1 Hour = 7 Years" with the logo; the message stays inside the part phones show |
| linkedin-cover.png | LinkedIn personal profile banner | 1584×396; text and logo on the right, because your photo covers the bottom-left |
| linkedin-company-cover.png | LinkedIn company page cover | 2256×382 (2× of 1128×191); text and logo on the right, clear of the page logo |
| instagram-post.png | First pinned Instagram post | 1080×1350 (4:5) |
| posts/post-1-miller-planet.png | Marketing post: who Miller is | 1080×1350 (4:5), Instagram and Facebook |
| posts/post-2-milson.png | Marketing post: Milson | 1080×1350 (4:5); captions in `posts/captions.md` |
| posts/post-3-we-teach.png | Marketing post: we teach, we don't build for you | 1080×1350 (4:5) |
| posts/post-4-since-2014.png | Marketing post: 12 years on Earth, 1 h 43 min on Miller | 1080×1350 (4:5); the numbers come from the render date |
| posts/post-5-ai-tools.png | Arabic post: AI tools your team doesn't use | 1080×1350 (4:5) |
| posts/post-6-falcon.png | Arabic post: the Falcon Shipping story | 1080×1350 (4:5) |
| posts/post-7-build-sprint.png | Arabic post: the two-day Build Sprint | 1080×1350 (4:5) |
| posts/post-8-founder.png | Arabic post: who's behind Miller | 1080×1350 (4:5) |
| reel/miller-reel-ar.mp4 | Arabic reel, no sound: add the voice-over from `reel/script.md` | 1080×1920, 27.5 s; `reel/scene-*.png` are stills (use scene-2 as the cover) |
| reel/milson/milson-reel-ar.mp4 | Arabic reel about Milson, no sound: voice-over in `reel/milson/script.md` | 1080×1920, 30.5 s; use `reel/milson/scene-2.png` as the cover |
| instagram-story.png | Instagram story or highlight | 1080×1920 |

Instagram has no cover photo: pin the post, and use the story for a highlight.

## profile/
`miller-company-profile.pdf`: a 5-page A4 company profile in English to send to companies
(LinkedIn messages, email): the problem, what teams learn, programmes, the Falcon Shipping
story, how we teach, and the founder. The links in it open the site, the booking page and LinkedIn.

## Rendering
All renders need headless Chrome through puppeteer-core (`npm i puppeteer-core` anywhere, then pass its path in `PUPPETEER=`):
- `node brand/render-covers.mjs`: covers and posts 1–4
- `node brand/render-posts-ar.mjs`: posts 5–8
- `node brand/render-reel.mjs main` or `milson`: the reels (needs ffmpeg; `STILLS=1` renders only the scene stills)
- `node brand/render-profile.mjs`: the company profile PDF

## The Miller's Planet picture

The covers and the website use the same picture: our own drawing of an astronaut
knee-deep in a grey ocean, a lander behind and a giant wave on the horizon
(`frontend/src/components/millerPlanet.js`). It is original artwork, not a still
from *Interstellar*: film stills belong to the studio and need a licence for
company use. To render the covers again: `node brand/render-covers.mjs` (see the
top of that file).

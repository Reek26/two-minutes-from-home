# Two Minutes from Home — demo funnel

Public demo (once Pages is on): **https://reek26.github.io/two-minutes-from-home/**

Demo only. No charge. No Gumroad. No Stripe. No WordPress yet.

## Turn on GitHub Pages (one click)

This token cannot create the Pages site (needs repo admin). After that one setting, every push deploys.

1. Open [Settings → Pages](https://github.com/Reek26/two-minutes-from-home/settings/pages)
2. Build and deployment → Source → **GitHub Actions**
3. Re-run **Deploy GitHub Pages** (Actions tab) or push any commit

Until then, serve the branch locally: `python3 -m http.server 8080` and open `index.html`.

## Reviewer path

1. [Sales](index.html) → Get the ebook. $4.99
2. [Checkout](checkout.html) — leave the $7 digital plan unchecked
3. Decline the printed 72-Hour Plan
4. See the today-only downsell (`This is the only chance you get this deal today.`)
5. Continue through the printed memoir (decline again to see the same today-only headline)
6. [Thanks](thanks.html) recap
7. [Five-email preview](emails.html) — shown because the digital plan was skipped

## Locked offer

| Step | Offer | Price |
| --- | --- | --- |
| Front | Two Minutes from Home ebook | $4.99 |
| Checkout bump | 72-Hour Tornado Plan digital | $7 |
| Post-purchase | Printed 72-Hour Plan + US Mail | $19.99 + $5.99 |
| Decline | Today-only printed plan | $16.99 + $5.99 |
| Next | Printed memoir + US Mail | $19.99 + $5.99 |
| Decline | Today-only printed memoir | $16.99 + $5.99 |

Print: Lulu prints one copy and ships it. No inventory.

Parked (not sold here): $9 founding reader, $14 audiobook.

Cover art is the memoir cover in `assets/cover.jpg`. Do not replace it.

## GitHub Pages

Static HTML. Workflow: `.github/workflows/pages.yml`. After Pages is enabled, the URL above serves this demo.

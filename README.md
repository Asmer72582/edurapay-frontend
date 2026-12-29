# EduRa website: EduRaPay and EduRaERP together

One website for both products, 24 pages. `public/` is what goes online. The pages in it are made from `src/`, so do not edit the `.html` files by hand.

## Look at it here

`node src/serve.mjs`, then open http://localhost:4300

## Change something

| What | Where |
|---|---|
| Phone, email, WhatsApp, logins, web address, "coming soon" | `src/config.mjs` |
| Home page | `src/home.mjs` |
| EduRaPay page | `src/pay.mjs` |
| EduRaERP page, and the 19 modules | `src/erp-home.mjs`, `src/erp.mjs` |
| Menu, footer, demo form | `src/parts.mjs` |
| Colours, fonts, sizes | `public/assets/tokens.css` |
| Posters | `print/build.mjs`, `print/print.css` |

Then run `node src/build.mjs`. After a change to a poster, the modules or the phone number, run `npm run posters`. That needs Chrome, `cwebp`, and the folders `eduraerp` and `edurapay-videos` beside this one.

## Put it online

`npx vercel login` once, then `npx vercel --prod` in this folder. This is its own Vercel project. It does not touch `edurapay-frontend`, which runs www.edurapay.in.

If the web address changes, write it in `siteUrl` in `src/config.mjs`, build, and put it online again. Search engines and shared links use it.

## Good to know

- The demo form has no server. It opens the visitor's own email app with the message written.
- The screens and posters show an invented college. Never use pictures with real students.
- The films are the small copies from `edurapay-film` and `eduraerp-video`.
- `landing/` is the older version of these pages.

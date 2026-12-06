# RP MILK UNION LTD — Website

This repository contains the responsive website for **RP MILK UNION LTD** designed for static hosting on **GitHub Pages**.

## Included Files
- `index.html` — Page layout, navigation, product catalog, subscription calculator, COD checkout & receipt modals, FAQ, contact form, and bottom Instagram link (`https://www.instagram.com/rpmilkunion/`).
- `styles.css` — Warm cream paper theme (`#F5F2EB`), terracotta (`#D94126`), golden yellow (`#F2B705`), charcoal (`#1E1E1E`), and responsive layout rules.
- `app.js` — Client-side product filtering, live search, nutrition modal, subscription builder, COD basket, printable COD slip, and `localStorage` order history.
- `assets/logo.svg` — **RP MILK UNION LTD** circular emblem inside a yellow badge lockup.

## Hosting on GitHub Pages
1. Create a new repository on GitHub and upload `index.html`, `styles.css`, `app.js`, and the `assets/` folder to the root branch (`main`).
2. Go to **Settings > Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, and save.
3. Note that GitHub Pages hosts static frontend files; COD orders and cart state are stored in the visitor's browser (`localStorage`), while inquiries open the visitor's mail client to `rpmilkunion@gmail.com`.


# Fastor ReactJS Assignment — Demo (Lightweight)

This is a lightweight demo project for the Fastor ReactJS assignment.

## What it contains
- A simple single-page React app (uses React via CDN) located in `public/`:
  - Login screen (enter 10-digit mobile) -> OTP screen (use **123456**)
  - Restaurants list fetched from a tiny REST API
  - Restaurant preview screen that superimposes the Fastor logo over the restaurant image
  - Ability to drag the logo to reposition (bonus)
  - Share: uses Web Share API when available, otherwise downloads generated image

- A small Express server (`server.js`) that serves the static frontend and exposes `/api/restaurants`.

## To run locally
1. Make sure you have Node.js installed (v14+).
2. In the project folder, run:
   ```bash
   npm install
   npm start
   ```
3. Open http://localhost:5000 in your browser.

## Notes
- The share capability depends on the browser. Mobile Chrome / Safari may support `navigator.share` for images.
- Images are included in `public/images/` and are simple placeholders created for the demo.
- This is intentionally a simple setup so you can inspect and extend quickly. For production you'd use a bundler (Vite/CRA) and optimized assets.

Enjoy — and good luck with your final round! 🚀

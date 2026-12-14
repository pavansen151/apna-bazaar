# Apna Bazaar (अपना बाजार) - Client Demo

This is a client presentation demo. Login, checkout, payment and orders are DEMO ONLY and use browser localStorage. No real order or payment happens.

## Run locally
npm install
npm run build   # renders views/ (EJS) into public/
npm start       # Express preview at http://localhost:3000
Or open public/index.html directly.

## Deploy on GitHub Pages
1. Create a new repo on GitHub, e.g. apna-bazaar.
2. git init && git add . && git commit -m "Apna Bazaar demo"
3. git remote add origin https://github.com/<you>/apna-bazaar.git && git push -u origin main
4. Repo Settings > Pages > Source: GitHub Actions. The included workflow (.github/workflows/pages.yml) builds and publishes public/.
5. Site: https://<you>.github.io/apna-bazaar/

## Demo vs future production
Demo now: products, search, filters, variants, cart, wishlist, coupons, lists, rewards, Hindi/English, demo checkout (UPI/COD), demo tracking, all in localStorage.
Production later: real login (OTP), payment gateway for UPI plus COD order backend, product and inventory database, admin panel for prices and stock, delivery radius check (5-6 km) by location, real order tracking and notifications.

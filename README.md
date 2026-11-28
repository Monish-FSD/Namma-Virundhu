# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Razorpay test checkout

Both dine-in bills and home-delivery orders use Razorpay Checkout in test mode. Delivery orders are created only after the server verifies a captured payment. Copy `Practice/.env.example` to `Practice/.env.local`, then replace the placeholders with your Razorpay **test** credentials:

```dotenv
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
```

Restart `npm run dev` after adding the keys. The key secret is used only on the server; do not add it to a `VITE_` variable or expose it in browser code. This demo rejects live keys and verifies standard-checkout signatures when provided, then confirms every payment against Razorpay's order/payment API and the server-calculated amount. Delivery fees are calculated on the server and included in the paid amount. Dine-in requires no sign-in; home delivery uses a front-end demo login/register that accepts a valid email or Indian mobile and does not create real accounts. The payment dropdown offers direct UPI Intent for GPay, Paytm and PhonePe on supported mobile devices, card checkout, and a Razorpay Test mode checkout. UPI PIN entry remains inside the UPI app; desktop UPI uses Razorpay's QR flow when available.

For Netlify production, `netlify.toml` configures the Vite build and routes `/api/razorpay/order` and `/api/razorpay/verify` to serverless functions. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` as Netlify Functions environment variables using test credentials only, then redeploy. Keep `.env.local` out of Git.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

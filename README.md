# Lilly Nail & Beauty preview website

A preview made by Autisync to show Lilly Nail & Beauty what their own website could be. It
says it is a preview and is hidden from search engines. Take it down if they say no.

## Vercel

Import this repository, framework preset **Other**, and deploy. The page needs the `lilly-preview` calendar on the server for booking, and `CHAT_KEY` for the chat.

## Connect it to the CRM

1. Push and deploy the CRM, then on the server:

   ```
   cd ~/autisync && docker compose exec crm-backend npm run demo:preview -- lilly
   ```

2. Copy the chat key it prints (`wc_...`) into Vercel as the environment variable
   `CHAT_KEY`, then redeploy.

Bookings then land in the account **Lilly Nail & Beauty (Preview)**, and a confirmation goes
to whatever email address was typed.

## Changing it

Edit the files in `src/` directly.

Try it locally: `node build.mjs`, then `npx serve dist`.

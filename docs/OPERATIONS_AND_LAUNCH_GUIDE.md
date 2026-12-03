# Emperor Dumpling — Launch, Domain, CMS & Maintenance Guide

## 1. Architecture Summary & Ownership
- **Framework:** Next.js (App Router, TypeScript) + Tailwind CSS
- **CMS Storage:** Server-side persistent JSON (`DATA_DIR/published.json`, `DATA_DIR/draft.json`, `DATA_DIR/history/`) + persistent image uploads (`DATA_DIR/uploads/`) + Catering Inquiries (`DATA_DIR/inquiries.json`)
- **Ownership:** 100% standard open-source code. Zero proprietary website builder lock-in. Any React/Next.js developer can maintain or extend it.

---

## 2. Hosting & Deployment (Low Cost, Persistent Storage)
Because the built-in CMS saves uploaded photos, drafts, publish history, and catering inquiries directly to disk (`DATA_DIR`), deploy on a **Node.js host with a persistent disk** (do **not** use a read-only/ephemeral serverless function host unless you later swap `src/lib/cms-store.ts` to a managed database + S3/R2).

Recommended simple, low-cost hosts:
1. **Render** (Web Service + 1 GB Persistent Disk mounted at `/var/data`) — ~$7/month
2. **Railway** (Node Service + Volume mounted at `/var/data`) — ~$5–$8/month
3. **DigitalOcean App Platform / Droplet** or **Fly.io** with Volume — ~$5–$6/month

### Build & Start Commands
- Build: `npm install && npm run build`
- Start: `npm run start`

### Required Environment Variables
Set these in your hosting provider's dashboard before going live:
- `NEXT_PUBLIC_SITE_URL=https://emperor-dumpling.com`
- `ADMIN_PASSWORD=<strong-unique-password>` (at least 12+ characters)
- `SESSION_SECRET=<random-32+-character-secret>`
- `DATA_DIR=/var/data/emperor-dumpling` (points to your persistent mounted volume)

### Optional Email Forwarding for Catering Inquiries
By default, all inquiries from `/catering` are saved safely in **Admin → Inquiries**. To also receive email notifications:
- `RESEND_API_KEY=<your-resend-api-key>`
- `CATERING_NOTIFICATION_EMAIL=<your-catering-inbox@emperor-dumpling.com>`
- `RESEND_FROM_EMAIL=Emperor Dumpling Catering <catering@emperor-dumpling.com>`

---

## 3. Connecting GoDaddy Domains Safely (No Email or Ordering Disruption)
1. **Do NOT touch GoDaddy DNS yet.** Deploy the new site to your host's temporary URL first (e.g., `emperor-dumpling.onrender.com`) and complete the entire Pre-Launch Testing Checklist.
2. **Never delete or modify `MX`, `TXT` (SPF/DKIM/DMARC), or `SRV` records** in GoDaddy — those control your business email.
3. **Only update web records (`A` and `CNAME` for `@` and `www`)** when ready to launch:
   - Record your current `A` and `www` `CNAME` values in a screenshot/text file first (this is your rollback record).
   - Point `@` (`A` record) to the IP address provided by your new host, and `www` (`CNAME` record) to your host's hostname.
   - Verify SSL (HTTPS) certificate issuance on the host.
   - Add `nydumpling.com` as a domain redirect (301 redirect to `https://emperor-dumpling.com`) in your host or GoDaddy Forwarding.
4. **Online Ordering Safety:** Your Toast and FrontEats ordering URLs run on Toast/FrontEats subdomains/servers, so changing `emperor-dumpling.com` DNS does not interrupt POS ordering.
5. **Rollback Plan:** If anything unexpected happens after DNS cutover, simply restore the saved `A` and `www` `CNAME` values in GoDaddy DNS; traffic reverts within minutes to the previous site.

---

## 4. Beginner-Friendly Website Maintenance Guide (`/admin`)
1. Open `https://emperor-dumpling.com/admin` and enter your `ADMIN_PASSWORD`.
2. **Preview Safely:** All changes save as a **Draft** first. Click **Save Draft** to refresh the live **Desktop / Mobile Preview** pane on the right. Visitors do not see draft edits until you click **Publish Live**.
3. **Upload Logo & Food Photos:** Go to **Media** or click **Upload Photo** inside Brand, Locations, or Menu Items.
4. **Update Menu Items & Location Pricing:**
   - Go to **Locations (5)** to update each store's independent hours, phone, email, ordering link, and Lunch Box / Lunch Special pricing.
   - Go to **Menu & Pricing** to add, edit, hide, or remove dishes and categories.
5. **Scheduled Promotions:** Go to **Promotions**, set a **Start Date** and **End Date**, and enable the promo. It automatically hides on the website after the End Date (Eastern Time).
6. **Confirm Pre-Launch Placeholders:** Check the **Launch Checklist** tab for any missing hours, phones, emails, photos, or unconfirmed initial prices.

---

## 5. Backup & Restoration Instructions
1. **Content Backup:** In `/admin` → **History & Backup**, click **Download JSON Backup** before major seasonal menu updates or monthly.
2. **Photo Backup:** Periodically snapshot or back up the persistent volume (`DATA_DIR/uploads`) on your hosting provider.
3. **Restore Previous Publish:** In **History & Backup**, click **Restore to Draft** next to any past version, check the Preview, and click **Publish Live**.
4. **Restore From JSON File:** Click **Import Backup into Draft**, verify the Preview, and click **Publish Live**.

---

## 6. Google Search Console & Google Business Profile
1. **Google Search Console:** Add `https://emperor-dumpling.com` as a Domain property using TXT verification in GoDaddy DNS (safe—does not affect email). Submit `https://emperor-dumpling.com/sitemap.xml`.
2. **Google Business Profile (All 5 Stores):**
   - Set each store's **Website** link to its dedicated page (e.g., `https://emperor-dumpling.com/locations/times-square`) rather than only the homepage.
   - Set each store's **Menu / Order Online** link to its exact Toast or FrontEats URL.
   - Keep **Name, Address, and Phone (NAP)** identical between Google Business Profile and each location page on your website.

---

## 7. Recurring Cost Estimate
- **Domain Registration (GoDaddy):** Existing cost (~$15–$22/year per domain)
- **Node.js Hosting + Persistent Disk (Render/Railway/Fly):** ~$5–$10/month
- **Email Notifications (Resend, optional):** $0/month free tier (up to 3,000 emails/month)
- **Third-Party Website Management Fee:** **$0/month** (eliminated)

---

## 8. Pre-Launch Testing Checklist
- [ ] Set `ADMIN_PASSWORD` and `SESSION_SECRET` on production host
- [ ] Upload official Emperor Dumpling logo and verify crisp display on header & footer
- [ ] Upload authentic food & storefront photos for Homepage, Categories, and all 5 Locations
- [ ] Add full verified menu items for all 7 categories from your restaurant menus
- [ ] Confirm Lunch Box pricing (`Classic`, `Deluxe`, `Ultimate`), `Lunch Special`, and Add-ons per location
- [ ] Enter confirmed operating hours, phone numbers, and store emails for all 5 locations
- [ ] Click every location's **Order Online** button and verify it opens the exact Toast / FrontEats store page
- [ ] Test **Find Nearest Location** on a mobile phone (Chrome & Safari)
- [ ] Submit a test inquiry on `/catering` and verify it appears in `/admin` → **Inquiries**
- [ ] Verify `/sitemap.xml` and `/robots.txt` return valid responses on your domain
- [ ] Run Google Lighthouse check on mobile & desktop before GoDaddy DNS cutover

# Keyzone Store - Feature Tracking

## Core Features
- [x] Product catalog page with listings
- [x] Product detail page with description and pricing
- [x] Shopping cart with item management
- [x] Checkout flow with order form
- [x] Order reference generation
- [x] Order status tracking with polling
- [x] User authentication (Manus OAuth)
- [x] User account dashboard with order history
- [x] Admin panel (admin-only access)
- [x] FAQ and Help/Info pages
- [x] Owner email notifications on new orders

## Database Schema
- [x] Products table
- [x] Orders table
- [x] Cart items table
- [x] Users table (from template)
- [x] Order status tracking

## Backend Procedures
- [x] Get products list
- [x] Get product by slug
- [x] Add to cart
- [x] Remove from cart
- [x] Update cart quantity
- [x] Create order
- [x] Get order by reference
- [x] Get user orders
- [x] Update order status (admin)
- [x] Get all orders (admin)
- [x] Send owner notification

## Frontend Pages
- [x] Home/Landing page
- [x] Products page
- [x] Product detail page
- [x] Cart page
- [x] Checkout page
- [x] Order status page
- [x] Account/Dashboard page
- [x] Admin panel
- [x] FAQ page
- [x] Help/Info pages
- [x] Login/Auth pages

## UI/Design
- [x] Elegant typography and layout
- [x] Premium color scheme
- [x] Responsive design
- [x] Loading states
- [x] Error handling
- [x] Success states

## Testing
- [x] Backend procedures tested
- [x] Frontend flows tested
- [x] Order polling works
- [x] Admin access restricted
- [x] Email notifications sent

## Deployment
- [x] All TypeScript errors fixed
- [x] All tests passing (4/4)
- [x] Dev server running
- [x] Ready for publication

## New Requirements (Round 2)
- [x] Fix product statuses: only ChatGPT Plus = active, all others = coming_soon
- [x] Update bank details: TDB bank, IBAN 130004000419108886, З.Өсөхбаяр
- [x] Build ChatGPT activation form with 3-step instructions and JSON validation
- [x] JSON paste field validation (disable submit if invalid)
- [x] After submit: success page with redirect to My Orders
- [x] Admin panel: see user submissions (name, email, JSON, dates)
- [x] Admin panel: JSON preview with copy and download buttons
- [x] Admin panel: approve/process orders
- [x] Footer with privacy policy, contact info on all pages
- [x] Testimonials/reviews carousel section on homepage
- [x] Generate product card images for all 15 products - uploaded to database
- [x] Add order activation form data to database schema
- [x] Order status page: waiting for admin approval flow

## Bug Fixes
- [x] Fix /admin route returning 404 error - now shows login prompt for unauthenticated users

## Round 3 - New Order Flow & Admin Improvements
- [x] Update order status enum: pending, payment_verifying, payment_verified, form_pending, form_submitted, processing, completed, rejected, need_correction, cancelled
- [x] Add paymentVerifiedAt and formSubmittedAt timestamps to orders table
- [x] Backend: orders.verifyPayment admin procedure
- [x] Backend: orders.reviewForm admin procedure (approve/reject/need_correction)
- [x] OrderStatus page: payment_verifying waiting page with persistent state
- [x] OrderStatus page: auto-transition to form when payment_verified
- [x] ActivationForm: hide direct links, use buttons instead
- [x] ActivationForm: 3 confirmation checkboxes required
- [x] ActivationForm: strict JSON validation (accessToken field check)
- [x] ActivationForm: disabled submit until all valid, Mongolian error messages
- [x] ActivationForm: success page → redirect to My Orders
- [x] AdminPanel: separate Payment Verification section
- [x] AdminPanel: separate Form Review section with JSON preview/copy/download
- [x] AdminPanel: dates display (payment verified, form submitted, activation start, expiry)
- [x] Checkout: "Төлбөр төлсөн" → payment_verifying status → redirect to waiting page

## Round 4 - Product List & Pricing Update
- [x] Replace old products with new 15 products (CapCut, Gemini, Grok, Apple Music, Freepik, Envato нэмэх)
- [x] Add originalPrice field to products table for strikethrough display
- [x] Update all product prices per new pricing list
- [x] Generate logos for new products (CapCut, Gemini, Grok, Apple Music, Freepik, Envato)
- [x] Frontend: show original price with red strikethrough + our price next to it
- [x] Remove products not in new list (Notion, Coursera, Disney+, YouTube, Grammarly, Midjourney)

## Round 4 - Fixes
- [x] Fix checkout routing mismatch (ProductDetail → Checkout slug contract)
- [x] Run pnpm test and fix any regressions (23 tests passed)
- [x] Verify all 15 product logos render correctly in browser

## Round 5 - Product Card Fixes
- [x] Set all products to "active" status (not just ChatGPT Plus)
- [x] All cards show "Захиалах" button instead of "Тун удахгүй"
- [x] Clean up product logo backgrounds (remove white/colored backgrounds)
- [x] Upload cleaned logos and update database
- [x] Verify all cards display correctly

## Round 5b - Quick Fixes
- [x] Fix duplicate footer (footer appears twice)
- [x] Process logo backgrounds for dark theme
- [x] Upload processed logos and update DB

## Round 6 - Checkout Flow Fix
- [x] After clicking "Төлбөр илгээсэн": if not logged in → redirect to login then back, if logged in → redirect to /order/REF (status page)

## Round 7 - Product Status Update
- [x] Set only ChatGPT Plus = active, all other 14 products = coming_soon
- [x] Frontend: coming_soon products show "Тун удахгүй" button (disabled, no checkout link)

## Round 8 - Content & Contact Update
- [x] Replace "100% найдвартай" and similar overstatements with honest, credible language
- [x] Update FAQ with better questions and answers
- [x] Update contact info: m.me/544644335405808, 72129113, info@keyzone.mn
- [x] Update "Чатлах" button to link to m.me/544644335405808
- [x] Add "5-15 минутад идэвхждэг" activation time info across checkout, product detail, FAQ, and order status pages
- [x] Add copy button for order reference number in checkout and order status pages (already exists in OrderStatus)
- [x] Fix order visibility - user should see their orders in profile/my orders page (already works via /account)

## Round 9 - Logo Integration
- [x] Process KeyZone.webp - remove white background, make dark-theme compatible
- [x] Upload processed logo to webdev storage
- [x] Replace text "K" logo in header with actual KeyZone logo image (bracket icon + KeyZone text)
- [x] Update favicon with KeyZone logo

## Round 10 - Logo & Color Redesign
- [x] Extract bracket-only logo (no middle text) and upload to storage
- [x] Update website color theme to match logo palette (violet/purple primary, gradient accents)
- [x] Replace header logo with SVG bracket-only component + "KeyZone" text
- [x] Set ChatGPT Plus as featured product in DB
- [x] Redesign featured product cards to look premium/beautiful with gradient borders
- [x] Remove middle text from logo brackets (show only { })
- [x] Update all pages (Home, ProductDetail, Checkout, App, Footer) to violet theme
- [x] Redesign all product cards to horizontal layout (image left, info right)
- [x] Keep only ChatGPT Plus as featured (removed Claude Pro & Canva Pro from featured)
- [x] Premium featured card: full-width banner with gradient border, feature bullets, CTA button

## Round 11 - Card Redesign & Status Filter
- [x] Restore status filter tabs (Идэвхтэй / Идэвхгүй / Тун удахгүй) in hero section
- [x] Redesign all product cards to vertical layout: image top half (large), info bottom half (name, short desc, price, button)
- [x] Featured card stays as premium horizontal banner (ChatGPT Plus only)
- [x] Card design: dark bg, ОНЦЛОХ badge top-left, status badge top-right, discount % badge, gradient button

## Round 12 - Multiple Fixes
- [x] Product card image backgrounds: brand-colored rounded bg per product (Claude=orange, ChatGPT=black, Netflix=red, etc.)
- [x] Fix admin reject button bug (reject and approve firing together)
- [x] Add delete button in "Төлбөр шалгах" admin panel
- [x] Add delete button in "Маягт шалгах" admin panel
- [x] Add delete button in "Бүх захиалга" admin panel
- [x] Change admin panel and form pages color theme to violet/purple (match site theme)
- [x] Fix FAQ text: updated "Бид хүртэхгүй" to "Таны нууц үгийг авахгүй — зөвхөн session token ашиглан идэвхжүүлнэ"

## Round 13 - Admin Product Image Upload
- [x] Backend: add updateProductImage procedure (admin only) to update imageUrl in DB
- [x] Backend: upload via S3 storage (base64 decode + storagePut)
- [x] Backend: add db.updateProductImage helper
- [x] Admin panel: add "Бүтээгдэхүүн" tab showing all products with current image
- [x] Admin panel: each product card has "Зураг солих" button that opens file picker
- [x] Admin panel: after upload, preview updates immediately via refetch
- [x] Admin panel: show upload progress/loading state with spinner
- [x] Admin panel: image size hint shown (512x512px, PNG/JPG, max 2MB)

## Round 14 - FormCard Activate/Deactivate & DB Fix
- [x] Fix DB expiresAt date error (SQL params type mismatch in reviewForm)
- [x] Add activate/deactivate toggle button in FormCard (for completed orders)
- [x] Show expiry date only when status is completed and expiresAt is set
- [x] Completed status shows "Идэвхтэй" badge with expiry date visible

## Round 15 - Checkout & Admin Panel Polish
- [x] Checkout: "Захиалах" creates order, reference code shown as "Гүйлгээний утга" in bank info with amber highlight
- [x] Checkout: 2-step flow - Step 1 form + Захиалах, Step 2 bank payment + Төлбөр илгээсэн
- [x] OrderStatus: pending status shows Төлбөр төлөгдөүгүй clearly with bank info
- [x] AdminPanel: PaymentCard shows name, email, phone, account email, product, reference code
- [x] AdminPanel: FormCard shows name, email, phone, account email, product, reference code
- [x] AdminPanel: consistent 3-column info grid across PaymentCard and FormCard

## Round 16 - Admin Order Filters
- [x] Add status filter dropdown to "Бүх захиалга" tab (all 10 statuses)
- [x] Add date range filter (өнөөдөр / 7 хоног / 30 хоног / бүгд)
- [x] Add customer search (name, email, reference code)
- [x] Add sort controls (огноо ↑↓, үнэ ↑↓)
- [x] Show filtered result count vs total
- [x] Clear all filters button

## Round 17 - In-App Browser Detection & Redirect
- [x] Detect Facebook/Instagram/Messenger/TikTok/WeChat/Snapchat/Twitter/LinkedIn in-app browser via User-Agent
- [x] iOS: auto-redirect to Safari using x-safari:// scheme
- [x] Android: auto-redirect to Chrome using intent:// scheme
- [x] Show friendly overlay with browser icon, explanation, open button, and URL copy button
- [x] Detection code in index.html (runs before React loads for fastest detection)
## Round 18 - Bank Info Update & QR Code
- [x] Update bank: Төрийн банк, IBAN MN780034180000447223, З.Өсөхбаяр (was TDB 130004000419108886)
- [x] Upload QR code image to S3 storage
- [x] Add QR code image next to bank info in Checkout page (Step 2)
- [x] Add QR code image next to bank info in OrderStatus page
- [x] Update all other places where old bank info appears (FAQ, etc.)

## Round 24 - Automated Order Notification System
- [x] Create notifications table in drizzle/schema.ts
- [x] Run migration and apply SQL
- [x] Add notification DB helpers in server/db.ts
- [x] Add notifications tRPC procedures (list, markRead, markAllRead, unreadCount)
- [x] Trigger notification to user when admin approves/rejects/activates order
- [x] Add notification bell icon in navbar with unread count badge
- [x] Build notifications dropdown for users
- [x] Add admin custom notification panel in AdminPanel
- [x] Write and pass notification system unit tests (29/29 passing)

## Round 25 - Footer Redesign & ChatGPT Plus Verification Guide
- [x] Redesign footer: multi-column layout with logo, links, social icons
- [x] Add social icon links: Facebook, Instagram, Messenger with Lucide/SVG icons
- [x] Add ChatGPT Plus verification guide section in ActivationForm success page
- [x] Guide: iPhone app - how to check Plus status in the app
- [x] Guide: iPhone - uninstall and reinstall ChatGPT app steps
- [x] Guide: Android app - how to check Plus status
- [x] Guide: PC/browser - how to check Plus status on chatgpt.com

## Round 27 - Footer Fix + Admin Product Editor + CSV Export
- [x] Fix footer category links (Бүх бүтээгдэхүүн, AI хэрэгсэл, Стриминг, Дизайн, Оффис)
- [x] Add admin product editor (name, price, description, status edit)
- [x] Add CSV export for orders in AdminPanel
- [x] Add Facebook Messenger chat widget (bottom-right corner)
- [x] Fix AdminPanel JSX structure errors

## Round 28 - Duration Selector & Auto Price Calculation

- [x] Add 1/3/6/12-month duration selector pill buttons to ProductDetail page
- [x] Auto-calculate total price with discounts (3mo=-10%, 6mo=-20%, 12mo=-30%)
- [x] Show savings amount and per-month price in price card
- [x] Update "Одоо захиалах" button label to show selected duration (e.g. "3 сараар захиалах")
- [x] Pass selected months via URL query param (?months=N) to Checkout page
- [x] Checkout reads months from URL, calculates correct total price with discount
- [x] Checkout order summary shows duration, discount %, and savings amount
- [x] Order notes field includes selected months info for admin visibility

## Round 29 - Automated CDK Activation System (autosubai.com integration)

### DB Schema
- [x] Add cdk_orders table (id, kinguin_order_id, product_id, total_tokens, used_tokens, created_at, notes)
- [x] Add cdk_tokens table (id, cdk_order_id, token, status: unused/assigned/used/failed, assigned_to_order_id, used_at, created_at)
- [x] Run migration and apply SQL

### Backend Procedures
- [x] admin.addCdkOrder: add Kinguin order + parse token list (newline/comma separated)
- [x] admin.getCdkOrders: list all CDK orders with usage stats
- [ ] admin.getCdkTokens: list tokens for a specific CDK order
- [x] admin.activateOrder: assign unused token to order, call autosubai.com /submit, parse HTML response, update order status + expiry date, mark token as used
- [x] Auto-notify admin when available tokens < 5 (low stock alert)

### autosubai.com Integration
- [x] Server-side HTTP POST to https://autosubai.com/submit with CDK token + user JSON
- [x] Parse HTML response to detect success vs error
- [x] On success: extract expiry info if available, mark order completed, set expiresAt
- [x] On failure: mark token as failed, try next available token, notify admin

### Admin UI
- [x] Add "CDK Токен" tab in AdminPanel
- [x] Sub-tab: CDK Orders list (Kinguin order ID, total/used/available tokens, date)
- [x] Add CDK Order form: paste Kinguin order ID + token list (one per line)
- [x] Token list view per order: show each token status (unused/assigned/used/failed)
- [x] Low stock warning banner when available tokens < 5

### Activation Flow
- [x] When admin clicks "Идэвхжүүлэх" on a form-submitted order:
  1. System picks next unused CDK token
  2. POSTs to autosubai.com/submit with token + user JSON
  3. If success → order status = completed, expiresAt = now + selected months, token = used
  4. If fail → token = failed, try next token, show error to admin
  5. User's "Миний захиалга" shows status + expiry date automatically

### User-facing
- [x] Order status page: show activation result (success/processing/failed)
- [x] My Orders: show expiry date for completed orders

## Round 29 - Additional Features

- [x] Wire CDK tab in AdminPanel (add "CDK Токен" tab to activeTab union + render CdkManager)
- [x] Add "Автоматаар идэвхжүүлэх" button in FormCard for ChatGPT Plus orders with form_submitted status
- [x] Add order_reviews table (orderId, userId, rating 1-5, comment, createdAt)
- [x] Add review DB helpers and tRPC procedures (create, list by product, get user review)
- [x] Build ActivationGuide page/component: step-by-step how to verify ChatGPT Plus on phone/PC/app
- [x] Show ActivationGuide after order is completed (in OrderStatus page)
- [x] Add review/rating UI on completed orders in MyOrders and OrderStatus pages
- [ ] Show public reviews on ProductDetail page (deferred)

## Round 30 - CDK Token Pool Queue

- [x] FIFO queue: getAvailableCdkToken picks from oldest CDK order first (not random)
- [x] Smart low-stock alert: warn owner when total pool drops to ≤5 tokens (with order details)
- [x] Empty-stock alert: notify owner immediately when pool hits 0 tokens
- [ ] CdkManager UI: show total available tokens across all orders (pool summary)
- [ ] CdkManager UI: per-order show "X токен үлдсэн / Y нийт" progress bar
- [x] Auto-activate: after using last token from an order, mark that CDK order as exhausted

## Round 30 Extended - Full CDK Audit Trail

- [ ] listTokensWithUsers: join cdkTokens + orders + users to show who used each token
- [ ] CdkManager: pool summary header (total unused/used/failed across all orders)
- [ ] CdkManager: per-order card with progress bar (X/Y tokens used)
- [ ] CdkManager: token detail table — token code, status, assigned user name+email, order ref, used date
- [ ] CdkManager: color-coded status badges (unused=green, assigned=yellow, used=blue, failed=red)

## Gap Fixes

- [ ] Fix CDK empty-stock alert: fire 🚨 alert even when cdkOrderExhausted is true AND remaining=0
- [ ] Add ReviewForm to Account/MyOrders page for completed orders
- [ ] admin.getCdkTokens procedure (list tokens for a specific order)

## Round 31 - Fully Automated End-to-End Activation Flow

- [ ] Backend: submitForm procedure auto-triggers CDK activation immediately after JSON submission
- [ ] Backend: return activation result (success/failed/no_token) from submitForm
- [ ] OrderStatus: "Төлбөр хүлээж байна" screen — no form, just waiting message until admin approves
- [ ] OrderStatus: after payment_verified → form appears automatically (polling)
- [ ] OrderStatus: after form submitted → "Идэвхжүүлж байна..." loading screen (auto-polling)
- [ ] OrderStatus: after completed → success screen with ActivationGuide
- [ ] ActivationForm: on submit success, show inline loading "Идэвхжүүлж байна..." instead of redirect
- [ ] ActivationForm: on activation success, show full success + ActivationGuide inline
- [ ] ActivationForm: on activation failure (no token/error), show friendly error with retry option

## Round 31 - Full System Integration

### ActivationForm (client/src/pages/ActivationForm.tsx)
- [ ] On submit: show "Идэвхжүүлж байна..." loading spinner (not redirect)
- [ ] On activated=true: show success screen inline with ActivationGuide
- [ ] On activated=false + error: show error screen with retry / contact support
- [ ] On activated=false + no error: show "Хүлээж байна, админ удахгүй идэвхжүүлнэ" screen

### OrderStatus (client/src/pages/OrderStatus.tsx)
- [ ] pending: show bank info + QR + "Төлбөр илгээсэн" button only
- [ ] payment_verifying: show "Таны төлбөрийг шалгаж байна... Админ зөвшөөрөхийг хүлээж байна" — NO form
- [ ] payment_verified/form_pending: show ActivationForm inline (no redirect)
- [ ] processing: show "Идэвхжүүлж байна..." spinner + poll every 3s
- [ ] completed: show success screen + expiry + ActivationGuide + ReviewForm
- [ ] form_submitted (no auto-activate): show "Маягт хүлээн авлаа, удахгүй идэвхжүүлнэ" message
- [ ] rejected/cancelled: show rejection message + contact support

### CdkManager (client/src/components/CdkManager.tsx)
- [ ] Pool summary header: total unused / used / failed / total across ALL orders
- [ ] Per-order card: Kinguin order ID, progress bar (X used / Y total), status badge
- [ ] Token audit table: token | status badge | user name | email | order ref | used date
- [ ] Color-coded badges: unused=green, assigned=yellow, used=blue, failed=red
- [ ] Expand/collapse per-order token table

### Account Page (client/src/pages/Account.tsx)
- [ ] Show ReviewForm for completed orders that have no review yet
- [ ] Show submitted review (read-only) for orders that already have a review

### ProductDetail (client/src/pages/ProductDetail.tsx)
- [ ] Show public reviews section at bottom (star average + list of reviews)

## Round 32 - Kinguin ORDER ID Linking in autosubai.com

- [x] autosubai.ts: checkCdkToken uses Kinguin ORDER ID in checkCode field; submitToAutosub uses CDK token only
- [x] db.ts: getAvailableCdkToken returns kinguinOrderId from parent cdk_orders table (JOIN)
- [x] routers.ts: pre-check with checkCdkToken(kinguinOrderId) before submitting in both submitSession and autoActivate

## Round 33 - CdkManager Bug Fixes

- [x] Smart paste: extract clean ORDER ID (alphanumeric only, strip "ORDER ID: " prefix)
- [x] Fix form submission error ("No values to set" toast) - fixed onDuplicateKeyUpdate issue
- [x] Manual mode: ORDER ID field auto-strips "ORDER ID: " prefix on input

## Round 34 - CDK Order Delete

- [x] Add deleteCdkOrder db helper (delete tokens first, then order)
- [x] Add cdk.deleteOrder tRPC procedure (admin only, blocks if tokens in 'assigned' state)
- [x] Add delete button with confirmation dialog in CdkManager UI

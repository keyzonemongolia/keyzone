# KeyZone Store — System Architecture

## Roles & Responsibilities

| Role | Who | What they do |
|------|-----|-------------|
| **Customer** | Logged-in buyer | Browse → Buy → Pay → Submit form → See result |
| **Admin** | Site owner (admin role) | Verify payments → Manage CDK pool → Manual retry |
| **System** | Automated backend | Auto-activate on form submit → Send notifications |
| **Owner** | Notification recipient | Receive alerts (low stock, exhausted, empty pool) |

---

## Full Customer Journey (State Machine)

```
[Home] → [ProductDetail] → [Checkout]
                                ↓
                         Creates order (status: pending)
                                ↓
                         [OrderStatus Page] — polls every 5s
                                ↓
         ┌──────────────────────────────────────────────────┐
         │  STATUS: pending                                  │
         │  UI: "Төлбөр хүлээгдэж байна"                   │
         │  Show: Bank info + QR code                        │
         │  Action: User pays → clicks "Төлбөр илгээсэн"   │
         │  → status: payment_verifying                      │
         └──────────────────────────────────────────────────┘
                                ↓
         ┌──────────────────────────────────────────────────┐
         │  STATUS: payment_verifying                        │
         │  UI: "Таны төлбөрийг шалгаж байна..."           │
         │  Show: Spinner + "Админ зөвшөөрөхийг хүлээж     │
         │         байна. Та юу ч хийх шаардлагагүй."      │
         │  Polls: every 5s waiting for admin approval       │
         └──────────────────────────────────────────────────┘
                                ↓ (Admin clicks "Зөвшөөрөх")
         ┌──────────────────────────────────────────────────┐
         │  STATUS: payment_verified / form_pending          │
         │  UI: ActivationForm appears automatically         │
         │  Show: 3-step instructions + JSON paste field    │
         │  Action: User pastes JSON → clicks "Илгээх"      │
         └──────────────────────────────────────────────────┘
                                ↓ (submitSession called)
         ┌──────────────────────────────────────────────────┐
         │  STATUS: processing (auto-activation running)     │
         │  UI: "Идэвхжүүлж байна..." loading screen        │
         │  Show: Animated spinner + progress message        │
         │  Backend: CDK token picked → autosubai.com POST  │
         │  Polls: every 3s checking for completion          │
         └──────────────────────────────────────────────────┘
                    ↓ success              ↓ failure
         ┌─────────────────┐    ┌──────────────────────────┐
         │ STATUS: completed│    │ STATUS: form_submitted    │
         │ UI: SUCCESS ✅   │    │ UI: "Алдаа гарлаа"       │
         │ Show:            │    │ Show: Error message +     │
         │  - Expiry date   │    │  "Админ дахин оролдоно"  │
         │  - ActivationGuide│   │  + Contact support link  │
         │  - ReviewForm    │    └──────────────────────────┘
         └─────────────────┘
```

---

## Admin Workflow

```
[AdminPanel] — 5 tabs:

1. "Төлбөр шалгах" tab
   - Shows: payment_verifying orders
   - Actions: ✅ Зөвшөөрөх → payment_verified
              ❌ Татгалзах → rejected
              🗑 Устгах → deleted

2. "Маягт шалгах" tab  
   - Shows: form_submitted orders (auto-activation failed)
   - Actions: ⚡ Дахин идэвхжүүлэх → calls cdk.autoActivate
              ✅ Дуусгах → completed (manual)
              ❌ Засах шаардлагатай → need_correction
              🗑 Устгах → deleted

3. "CDK Токен" tab (CdkManager)
   - Pool Summary: total unused / used / failed across ALL orders
   - Per-order cards: Kinguin order ID, progress bar (X/Y used)
   - Token audit table: token code | status | user name | email | order ref | used date
   - Add new order form: paste Kinguin order ID + token list

4. "Бүтээгдэхүүн" tab
   - Edit product name, price, description, status
   - Upload product images

5. "Бүх захиалга" tab
   - Filter by status, date, search by name/email/ref
   - CSV export
```

---

## CDK Token Pool Logic

```
Pool = All CDK orders combined (FIFO queue)

When submitSession is called:
  1. getAvailableCdkToken() → picks oldest order's oldest unused token
  2. If token found → auto-activate immediately
  3. If no token → save form, notify owner, admin activates manually

Token states:
  unused → assigned → used (success)
                    → failed (retry with next token)

Notifications to owner:
  🔴 CDK Order exhausted: specific Kinguin batch ran out
  🚨 Pool empty: NO tokens left anywhere (critical)
  ⚠️ Pool low: ≤5 tokens remaining (warning)
```

---

## Page Responsibilities

| Page | Role | Purpose |
|------|------|---------|
| `/` Home | Customer | Discover products, see featured ChatGPT Plus |
| `/products` | Customer | Browse all products with status filter |
| `/products/:slug` | Customer | Product detail + duration selector + price |
| `/checkout/:slug` | Customer | Order form + bank payment info |
| `/order/:ref` | Customer | **State machine UI** — shows correct screen per status |
| `/account` | Customer | Order history + review/rating for completed orders |
| `/admin` | Admin | Full management panel |
| `/faq` | Public | Help & FAQ |

---

## Notification Flow

| Trigger | Recipient | Channel |
|---------|-----------|---------|
| New order created | Owner | notifyOwner() |
| Payment submitted | Owner | notifyOwner() |
| Payment verified | Customer | in-app notification |
| Form submitted (no token) | Owner | notifyOwner() |
| Auto-activation started | Customer | in-app notification |
| Auto-activation success | Customer | in-app notification |
| Auto-activation failed | Owner | notifyOwner() |
| CDK order exhausted | Owner | notifyOwner() |
| Pool ≤5 tokens | Owner | notifyOwner() |
| Pool empty | Owner | notifyOwner() |

---

## Data Flow: submitSession (The Core)

```
User clicks "Илгээх" in ActivationForm
  → trpc.orders.submitSession.mutate({ referenceCode, sessionJson, accountEmail })
  → Server:
      1. Validate order exists + status is payment_verified
      2. Save sessionJson to DB
      3. Set status = form_submitted
      4. getAvailableCdkToken() (FIFO)
      5a. Token found:
          - assignCdkToken(token.id, order.id)
          - status = processing
          - submitToAutosub(token, sessionJson, ref)
          - If success: status = completed, expiresAt set, token = used
          - If fail: token = failed, status = form_submitted, notify owner
      5b. No token:
          - status stays form_submitted
          - notify owner to add CDK tokens
  → Return: { success, activated, expiresAt?, activationError? }
  → Client:
      - activated=true → show success screen + ActivationGuide
      - activated=false, error → show error screen
      - activated=false, no error → show "Хүлээж байна" screen (admin will activate)
```

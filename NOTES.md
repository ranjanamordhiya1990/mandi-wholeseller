# Developer Notes — Mandi Wholeseller

## Where business logic lives

| Concern | Location |
|---------|----------|
| Auth / session / `wholesalerId` | `lib/auth.ts`, `middleware.ts`, `app/api/auth/[...nextauth]/route.ts` |
| Zod schemas | `lib/validators/index.ts` |
| Products | `lib/services/products.ts` + `lib/actions/products.ts` |
| Daily prices | `lib/services/pricing.ts` + `lib/actions/prices.ts` |
| Retailers | `lib/services/retailers.ts` + `lib/actions/retailers.ts` |
| Billing + bill numbers | `lib/services/billing.ts` + `lib/actions/bills.ts` |
| Payments | `lib/services/payments.ts` + `lib/actions/payments.ts` |
| Ledger balance | `lib/services/ledger.ts` (used inside Prisma `$transaction`) |
| Dashboard aggregates | `lib/services/dashboard.ts` |
| Reports / CSV data | `lib/services/reports.ts` |
| Bill PDF | `app/api/bills/[id]/pdf/route.ts` |

UI pages under `app/(dashboard)/...` are mostly Server Components that load data and pass it to client components in `components/` for forms and interactivity.

## Security rules (do not break)

1. Always call `requireWholesalerId()` (or `getServerSession`) in Server Actions / API routes — never trust a client-sent `wholesalerId`.
2. Before mutating a retailer/product/bill/payment, verify `record.wholesalerId === session.wholesalerId`.
3. Ledger entries for bills and payments are created in the **same** `prisma.$transaction` as the triggering write so `balanceAfter` stays consistent.
4. Passwords are bcrypt-hashed; never select/return `password` in API responses.

## Ledger formula

```
balanceAfter = previousBalance + (type === "debit" ? amount : -amount)
```

- Bill → debit (increases due)
- Payment → credit (decreases due)
- Latest `balanceAfter` for a retailer = current due

## How to add a new feature

Example: add a “delivery note” field on bills.

1. Update `prisma/schema.prisma` (`Transaction` model) and run `npx prisma migrate dev`.
2. Extend `createBillSchema` in `lib/validators/index.ts`.
3. Wire the field through `lib/services/billing.ts` and `lib/actions/bills.ts`.
4. Update UI in `components/bills/new-bill-form.tsx` and the bill detail page.
5. Keep all queries scoped with `wholesalerId` from the session.

## Soft deletes

Products and retailers use `isDeleted: true` — never hard-delete. List queries always filter `isDeleted: false`.

## Seed account

- Phone: `9999999999`
- Password: `Admin@123`
- Sample products: टमाटर, आलू, प्याज

import { z } from "zod";
import { bi } from "@/lib/i18n";

export const loginSchema = z.object({
  phone: z
    .string()
    .min(10, bi("फ़ोन नंबर आवश्यक है", "Phone number is required"))
    .max(15, bi("अमान्य फ़ोन नंबर", "Invalid phone number")),
  password: z
    .string()
    .min(6, bi("पासवर्ड कम से कम 6 अक्षर का होना चाहिए", "Password must be at least 6 characters")),
});

export const productSchema = z.object({
  name: z.string().min(1, bi("नाम आवश्यक है", "Name is required")).max(100),
  unit: z.enum(["kg", "quintal", "dozen", "piece"], {
    errorMap: () => ({ message: bi("इकाई चुनें", "Select unit") }),
  }),
  isActive: z.boolean().default(true),
});

export const productUpdateSchema = productSchema.partial().extend({
  id: z.string().uuid(),
});

export const retailerSchema = z.object({
  name: z.string().min(1, bi("नाम आवश्यक है", "Name is required")).max(100),
  phone: z
    .string()
    .min(10, bi("फ़ोन आवश्यक है", "Phone is required"))
    .max(15),
  shopName: z.string().max(100).optional().nullable(),
  address: z.string().max(255).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const retailerUpdateSchema = retailerSchema.partial().extend({
  id: z.string().uuid(),
});

export const dailyPriceItemSchema = z.object({
  productId: z.string().uuid(),
  price: z.coerce
    .number()
    .min(0, bi("कीमत 0 या अधिक होनी चाहिए", "Price must be 0 or more")),
});

export const bulkPriceSchema = z.object({
  date: z.string().optional(),
  prices: z.array(dailyPriceItemSchema).min(1),
});

export const billItemSchema = z
  .object({
    productId: z.string().uuid(),
    productName: z.string().min(1),
    price: z.coerce.number().min(0),
    quantity: z.coerce
      .number()
      .positive(
        bi("मात्रा 0 से अधिक होनी चाहिए", "Quantity must be greater than 0")
      ),
    unit: z.string().min(1),
    total: z.coerce.number().min(0),
    saleMode: z.enum(["unit", "box"]).optional().default("unit"),
    boxCount: z.coerce.number().positive().optional().nullable(),
    qtyPerBox: z.coerce.number().positive().optional().nullable(),
  })
  .superRefine((item, ctx) => {
    if (item.saleMode !== "box") return;
    if (!item.boxCount || item.boxCount <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: bi("बॉक्स संख्या दर्ज करें", "Enter number of boxes"),
        path: ["boxCount"],
      });
    }
    if (!item.qtyPerBox || item.qtyPerBox <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: bi(
          "एक बॉक्स में मात्रा दर्ज करें",
          "Enter quantity per box"
        ),
        path: ["qtyPerBox"],
      });
    }
  });

export const createBillSchema = z.object({
  retailerId: z.string().uuid(),
  items: z
    .array(billItemSchema)
    .min(1, bi("कम से कम एक आइटम जोड़ें", "Add at least one item")),
  paidAmount: z.coerce.number().min(0).default(0),
  note: z.string().max(500).optional().nullable(),
  paymentMode: z.enum(["cash", "upi", "bank"]).optional(),
});

export const paymentSchema = z.object({
  retailerId: z.string().uuid(),
  amount: z.coerce
    .number()
    .positive(bi("राशि 0 से अधिक होनी चाहिए", "Amount must be greater than 0")),
  mode: z.enum(["cash", "upi", "bank"]),
  transactionId: z.string().uuid().optional().nullable(),
});

export const ledgerFilterSchema = z.object({
  retailerId: z.string().uuid().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

export const reportFilterSchema = z.object({
  month: z.coerce.number().min(1).max(12),
  year: z.coerce.number().min(2020).max(2100),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type RetailerInput = z.infer<typeof retailerSchema>;
export type CreateBillInput = z.infer<typeof createBillSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;

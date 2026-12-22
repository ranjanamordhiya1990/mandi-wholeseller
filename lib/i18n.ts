/** Dual-language label helper: Hindi / English */
export function bi(hi: string, en: string): string {
  return `${hi} / ${en}`;
}

export const labels = {
  appName: bi("मंडी होलसेलर", "Mandi Wholesaler"),
  appTagline: bi("होलसेल मंडी ऐप", "Wholesale Mandi App"),

  // Nav
  dashboard: bi("डैशबोर्ड", "Dashboard"),
  prices: bi("आज की कीमत", "Today's Prices"),
  products: bi("उत्पाद", "Products"),
  retailers: bi("खुदरा विक्रेता", "Retailers"),
  bills: bi("बिल", "Bills"),
  payments: bi("पेमेंट", "Payments"),
  ledger: bi("खाता बही", "Ledger"),
  reports: bi("रिपोर्ट", "Reports"),

  // Common
  welcome: bi("स्वागत है", "Welcome"),
  logout: bi("लॉग आउट", "Logout"),
  save: bi("सेव करें", "Save"),
  saving: bi("सेव हो रहा है...", "Saving..."),
  cancel: bi("रद्द करें", "Cancel"),
  edit: bi("संपादित करें", "Edit"),
  delete: bi("हटाएँ", "Delete"),
  view: bi("देखें", "View"),
  actions: bi("क्रिया", "Actions"),
  status: bi("स्थिति", "Status"),
  active: bi("सक्रिय", "Active"),
  inactive: bi("निष्क्रिय", "Inactive"),
  name: bi("नाम", "Name"),
  phone: bi("फ़ोन", "Phone"),
  phoneNumber: bi("फ़ोन नंबर", "Phone Number"),
  password: bi("पासवर्ड", "Password"),
  address: bi("पता", "Address"),
  shopName: bi("दुकान का नाम", "Shop Name"),
  unit: bi("इकाई", "Unit"),
  date: bi("तारीख", "Date"),
  amount: bi("राशि", "Amount"),
  note: bi("नोट (वैकल्पिक)", "Note (optional)"),
  noteLabel: bi("नोट", "Note"),
  loading: bi("लोड हो रहा है...", "Loading..."),
  none: "—",
  all: bi("सभी", "All"),
  from: bi("से", "From"),
  to: bi("तक", "To"),
  clearFilters: bi("फ़िल्टर हटाएँ", "Clear filters"),
  confirmDelete: bi(
    "क्या आप हटाना चाहते हैं?",
    "Are you sure you want to delete?"
  ),

  // Login
  loginTitle: bi("मंडी होलसेलर", "Mandi Wholesaler"),
  loginDesc: bi(
    "होलसेलर लॉगिन — फ़ोन नंबर और पासवर्ड से प्रवेश करें",
    "Wholesaler login — enter with phone number and password"
  ),
  login: bi("लॉगिन", "Login"),
  loggingIn: bi("लॉगिन हो रहा है...", "Logging in..."),
  loginSuccess: bi("लॉगिन सफल", "Login successful"),
  loginFailed: bi(
    "गलत फ़ोन नंबर या पासवर्ड",
    "Invalid phone number or password"
  ),

  // Dashboard
  dashboardSubtitle: bi(
    "आज का सारांश और त्वरित क्रियाएँ",
    "Today's summary and quick actions"
  ),
  updatePrices: bi("आज की कीमत अपडेट करें", "Update Today's Prices"),
  newBill: bi("नया बिल", "New Bill"),
  receivePayment: bi("पेमेंट प्राप्त करें", "Receive Payment"),
  todaySales: bi("आज की बिक्री", "Today's Sales"),
  cash: bi("नकद", "Cash"),
  credit: bi("उधार", "Credit"),
  totalOutstanding: bi("कुल बकाया", "Total Outstanding"),
  allRetailersDue: bi(
    "सभी खुदरा विक्रेताओं का बकाया",
    "Outstanding across all retailers"
  ),
  topProductsToday: bi("आज के टॉप उत्पाद", "Top Products Today"),
  noSalesToday: bi("आज अभी कोई बिक्री नहीं", "No sales yet today"),
  last7DaysSales: bi("पिछले 7 दिन की बिक्री", "Last 7 Days Sales"),
  sales: bi("बिक्री", "Sales"),

  // Products
  productsSubtitle: bi(
    "सब्ज़ी / फल सूची प्रबंधित करें",
    "Manage vegetable / fruit list"
  ),
  newProduct: bi("नया उत्पाद", "New Product"),
  editProduct: bi("उत्पाद संपादित करें", "Edit Product"),
  productAdded: bi("उत्पाद जोड़ा गया", "Product added"),
  productUpdated: bi("उत्पाद अपडेट हुआ", "Product updated"),
  productDeleted: bi("उत्पाद हटाया गया", "Product deleted"),
  confirmDeleteProduct: bi(
    "क्या आप इस उत्पाद को हटाना चाहते हैं?",
    "Do you want to delete this product?"
  ),
  noProducts: bi("अभी कोई उत्पाद नहीं", "No products yet"),
  unitKg: bi("किलो (kg)", "Kilogram (kg)"),
  unitQuintal: bi("क्विंटल", "Quintal"),
  unitDozen: bi("दर्जन", "Dozen"),
  unitPiece: bi("पीस", "Piece"),
  selectUnit: bi("इकाई चुनें", "Select unit"),

  // Prices
  pricesSubtitle: bi(
    "सभी सक्रिय उत्पादों की आज की दर अपडेट करें",
    "Update today's rates for all active products"
  ),
  saveAll: bi("सभी सेव करें", "Save All"),
  yesterdayPrice: bi("कल की कीमत", "Yesterday's Price"),
  todayPriceInr: bi("आज की कीमत (₹)", "Today's Price (₹)"),
  history: bi("इतिहास", "History"),
  priceHistory: bi("कीमत इतिहास", "Price History"),
  noHistory: bi("कोई इतिहास नहीं", "No history"),
  addProductsFirst: bi("पहले उत्पाद जोड़ें", "Add products first"),
  enterAtLeastOnePrice: bi(
    "कम से कम एक कीमत दर्ज करें",
    "Enter at least one price"
  ),
  pricesSaved: bi("आज की कीमतें सेव हो गईं", "Today's prices saved"),
  price: bi("कीमत", "Price"),

  // Retailers
  retailersSubtitle: bi("ग्राहक / रिटेलर सूची", "Customer / retailer list"),
  newRetailer: bi("नया रिटेलर", "New Retailer"),
  editRetailer: bi("रिटेलर संपादित करें", "Edit Retailer"),
  retailerAdded: bi("खुदरा विक्रेता जोड़ा गया", "Retailer added"),
  updated: bi("अपडेट हुआ", "Updated"),
  deleted: bi("हटाया गया", "Deleted"),
  noRetailers: bi("कोई रिटेलर नहीं", "No retailers"),
  shop: bi("दुकान", "Shop"),
  currentDue: bi("वर्तमान बकाया", "Current Due"),
  billHistory: bi("बिल इतिहास", "Bill History"),
  paymentHistory: bi("पेमेंट इतिहास", "Payment History"),
  noBills: bi("कोई बिल नहीं", "No bills"),
  noPayments: bi("कोई पेमेंट नहीं", "No payments"),

  // Bills
  allTransactions: bi("सभी लेन-देन", "All transactions"),
  billNo: bi("बिल नं.", "Bill No."),
  retailer: bi("रिटेलर", "Retailer"),
  total: bi("कुल", "Total"),
  due: bi("बकाया", "Due"),
  paid: bi("अदा", "Paid"),
  selectRetailer: bi("रिटेलर चुनें", "Select retailer"),
  items: bi("आइटम", "Items"),
  selectProduct: bi("उत्पाद चुनें", "Select product"),
  add: bi("जोड़ें", "Add"),
  quantity: bi("मात्रा", "Quantity"),
  saleBy: bi("बिक्री", "Sale by"),
  saleLoose: bi("खुला", "Loose"),
  saleBox: bi("बॉक्स", "Box"),
  boxes: bi("बॉक्स संख्या", "Boxes"),
  qtyPerBox: bi("प्रति बॉक्स", "Per box"),
  boxCalcHint: bi(
    "राशि = बॉक्स × प्रति बॉक्स मात्रा × इकाई दर",
    "Amount = boxes × qty per box × unit rate"
  ),
  pdfFailed: bi("PDF डाउनलोड नहीं हो सका", "Could not download PDF"),
  downloadingPdf: bi("PDF बन रहा है...", "Preparing PDF..."),
  payment: bi("भुगतान", "Payment"),
  fullCash: bi("पूरा नकद", "Full cash"),
  fullCredit: bi("पूरा उधार", "Full credit"),
  paidAmount: bi("अदा की गई राशि", "Paid amount"),
  paymentMode: bi("पेमेंट मोड", "Payment mode"),
  modeCash: bi("नकद (Cash)", "Cash"),
  modeUpi: "UPI",
  modeBank: bi("बैंक", "Bank"),
  createBill: bi("बिल बनाएँ", "Create Bill"),
  creatingBill: bi("बिल बन रहा है...", "Creating bill..."),
  newBillSubtitle: bi(
    "रिटेलर चुनें और आइटम जोड़ें",
    "Select retailer and add items"
  ),
  noPriceSet: bi("(कीमत नहीं)", "(no price)"),
  priceNotSetToast: bi(
    "आज की कीमत सेट नहीं है — पहले कीमत अपडेट करें",
    "Today's price not set — update prices first"
  ),
  addAtLeastOneItem: bi(
    "कम से कम एक आइटम जोड़ें",
    "Add at least one item"
  ),
  downloadPdf: bi("PDF डाउनलोड", "Download PDF"),
  shareWhatsapp: bi("WhatsApp पर शेयर", "Share on WhatsApp"),
  thanks: bi("धन्यवाद!", "Thank you!"),

  // Payments
  paymentsSubtitle: bi(
    "रिटेलर से भुगतान दर्ज करें",
    "Record payment from retailer"
  ),
  newPayment: bi("नया पेमेंट", "New Payment"),
  amountInr: bi("राशि (₹)", "Amount (₹)"),
  mode: bi("मोड", "Mode"),
  savePayment: bi("पेमेंट सेव करें", "Save Payment"),
  recentPayments: bi("हाल के पेमेंट", "Recent Payments"),
  enterValidAmount: bi("सही राशि दर्ज करें", "Enter a valid amount"),
  paymentSaved: bi("पेमेंट दर्ज हो गया", "Payment recorded"),

  // Ledger
  ledgerSubtitle: bi(
    "डेबिट (बिल) और क्रेडिट (पेमेंट) के साथ रनिंग बैलेंस",
    "Running balance with debit (bill) and credit (payment)"
  ),
  type: bi("प्रकार", "Type"),
  debitBill: bi("डेबिट (बिल)", "Debit (Bill)"),
  creditPayment: bi("क्रेडिट (पेमेंट)", "Credit (Payment)"),
  balanceAfter: bi("बैलेंस बाद", "Balance After"),
  noEntries: bi("कोई एंट्री नहीं", "No entries"),

  // Reports
  reportsSubtitle: bi(
    "मासिक बिक्री और रिटेलर बकाया — CSV निर्यात",
    "Monthly sales and retailer dues — CSV export"
  ),
  monthlySalesReport: bi("मासिक बिक्री रिपोर्ट", "Monthly Sales Report"),
  month: bi("महीना", "Month"),
  year: bi("वर्ष", "Year"),
  show: bi("दिखाएँ", "Show"),
  exportCsv: bi("CSV निर्यात", "Export CSV"),
  totalSales: bi("कुल बिक्री", "Total Sales"),
  billCount: bi("बिल संख्या", "Bill Count"),
  noSalesThisMonth: bi(
    "इस महीने कोई बिक्री नहीं",
    "No sales this month"
  ),
  retailerDuesReport: bi("रिटेलर बकाया रिपोर्ट", "Retailer Dues Report"),

  // Status
  statusPaid: bi("भुगतान पूरा", "Paid"),
  statusPartial: bi("आंशिक", "Partial"),
  statusUnpaid: bi("बकाया", "Unpaid"),

  // Errors / actions
  pleaseLoginAgain: bi(
    "कृपया फिर से लॉग इन करें",
    "Please log in again"
  ),
  forbidden: bi("अनुमति नहीं है", "Not allowed"),
  alreadyExists: bi(
    "यह रिकॉर्ड पहले से मौजूद है",
    "This record already exists"
  ),
  somethingWrong: bi(
    "कुछ गलत हो गया। फिर कोशिश करें।",
    "Something went wrong. Please try again."
  ),
  invalidData: bi("अमान्य डेटा", "Invalid data"),
} as const;

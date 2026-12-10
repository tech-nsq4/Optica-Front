export const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  brand: string;
  name: string;
  specs?: string;
  price: number;
  stock: number;
  category: Category;
  image: string;
  isNew?: boolean;
  isOutOfStock?: boolean;
}

export type Category =
  | "all"
  | "frames"
  | "medical"
  | "contact"
  | "sunglasses"
  | "accessories";

export interface CartItem {
  product: Product;
  qty: number;
}

export interface PendingInvoice {
  id: string;
  customer: string;
  meta: string;
  total: number;
  time: string;
}

// ─── Categories ───────────────────────────────────────────────────────────────

export const categories: { key: Category; label: string; count: number }[] = [
  { key: "all", label: "الكل", count: 0 },
  { key: "frames", label: "إطارات", count: 6 },
  { key: "medical", label: "عدسات طبية", count: 3 },
  { key: "contact", label: "عدسات لاصقة", count: 1 },
  { key: "sunglasses", label: "شمسية", count: 2 },
  { key: "accessories", label: "إكسسوارات", count: 1 },
];

// ─── Products ─────────────────────────────────────────────────────────────────

export const products: Product[] = [
  {
    id: "P1",
    brand: "TOM FORD",
    name: "أسبتيت هافانا",
    specs: "54□18 · هافانا",
    price: 1250,
    stock: 3,
    category: "frames",
    image:
      "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P2",
    brand: "OAKLEY",
    name: "إيردروب",
    specs: "57□18 · أسود مطفي",
    price: 620,
    stock: 6,
    category: "frames",
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P3",
    brand: "RAY-BAN",
    name: "كلوب ماستر",
    specs: "51□21 · أسود/ذهبي",
    price: 690,
    stock: 9,
    category: "frames",
    image:
      "https://images.unsplash.com/photo-1508296695146-257a814070b4?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P4",
    brand: "PRADA",
    name: "سيمبول",
    specs: "49□20 · أسود",
    price: 1490,
    stock: 0,
    category: "sunglasses",
    isOutOfStock: true,
    image:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P5",
    brand: "RAY-BAN",
    name: "أفييتر كلاسيك",
    specs: "G-15 · 58□14",
    price: 760,
    stock: 8,
    category: "sunglasses",
    image:
      "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P6",
    brand: "ACUVUE",
    name: "أوازيس أسبوعين",
    specs: "علبة 6 حبات",
    price: 165,
    stock: 30,
    category: "contact",
    image:
      "https://images.unsplash.com/photo-1587556930799-8dca6fad6d41?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P7",
    brand: "LINDBERG",
    name: "ار تيتانيوم",
    specs: "52□18 · تيتانيوم",
    price: 2210,
    stock: 2,
    category: "frames",
    image:
      "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P8",
    brand: "مارك المحل",
    name: "بخاخ تنظيف العدسات",
    specs: "60 مل",
    price: 25,
    stock: 60,
    category: "accessories",
    image:
      "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P9",
    brand: "ESSILOR",
    name: "كريزال 1.67",
    specs: "فردي · مقاوم للخدش",
    price: 850,
    stock: 11,
    category: "medical",
    image:
      "https://images.unsplash.com/photo-1587556930799-8dca6fad6d41?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P10",
    brand: "HOYA",
    name: "بلو كنترول",
    specs: "1.6 · مقاوم للضوء الأزرق",
    price: 680,
    stock: 7,
    category: "medical",
    image:
      "https://images.unsplash.com/photo-1587556930799-8dca6fad6d41?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P11",
    brand: "ZEISS",
    name: "إنديفيدوال 2",
    specs: "1.74 · بريميوم",
    price: 1600,
    stock: 4,
    category: "medical",
    image:
      "https://images.unsplash.com/photo-1587556930799-8dca6fad6d41?w=300&h=200&fit=crop&auto=format",
  },
  {
    id: "P12",
    brand: "AIR OPTIX",
    name: "نايتس أند ديز",
    specs: "علبة 6 حبات · شهري",
    price: 220,
    stock: 24,
    category: "contact",
    image:
      "https://images.unsplash.com/photo-1587556930799-8dca6fad6d41?w=300&h=200&fit=crop&auto=format",
  },
];

// ─── Pending Invoices ─────────────────────────────────────────────────────────

export const pendingInvoices: PendingInvoice[] = [
  {
    id: "INV-001",
    customer: "خالد الشمري",
    meta: "3 أصناف · علقها سلطان",
    total: 1104,
    time: "11:20",
  },
  {
    id: "INV-002",
    customer: "عميل نقدي",
    meta: "2 صنف",
    total: 55,
    time: "12:05",
  },
];

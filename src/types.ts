export interface NutritionRow {
  label: string;
  per80gJar: string;
  per30gServe: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  shortDescription: string;
  tastingNotes: string;
  weightGrams: number;
  weightLabel: string;
  mrpInr: number;
  offerPriceInr: number;
  category: 'spiced' | 'classic' | 'combo';
  categoryLabel: string;
  spiceLevel: number;
  crunchProfile: string;
  roastingMethod: string;
  shelfLife: string;
  ingredients: string;
  imageUrl: string;
  comboImages?: string[];
  tagText?: string;
  accentHex: string;
  nutrition: NutritionRow[];
}

export interface CartItem {
  product: Product;
  qty: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface OrderRecord {
  id?: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'cod';
  paymentStatus: 'paid' | 'cod_pending';
  paymentRef: string;
  orderStatus: 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
  itemsSummary: string[];
  grandTotalInr: number;
  createdAt: string;
}

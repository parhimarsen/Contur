export interface Purchase {
  id: string | null; // При смене цены, id остаются одинаковыми
  product: string; //ProductItem и Purchase, разница между покупкой и продуктом
  shop: string;
  pricePerKg: number;
  date: Date;
  weight: number;
}
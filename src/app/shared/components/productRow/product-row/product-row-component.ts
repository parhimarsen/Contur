import { Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductItem } from '../../../../app';

@Component({
  selector: 'app-purchase-list',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './product-row-component.html',
  styleUrl: './product-row-component.scss',
})
export class PurchaseListComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) products: ProductItem[] = [];

  // В PurchaseListComponent:
  searchQuery = '';
  selectedShop = 'ALL';

  // Автоматически собирает список уникальных магазинов из переданных товаров
  get availableShops(): string[] {
    const shops = this.products.flatMap((item) => item.shop);
    return Array.from(new Set(shops));
  }

  // Возвращает отфильтрованный список для @for
  get visibleProducts(): ProductItem[] {
    return this.products.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesShop =
        this.selectedShop === 'ALL' || item.shop.includes(this.selectedShop as any);
      return matchesSearch && matchesShop;
    });
  }

  // Геттер автоматически пересчитает сумму при изменении любого input
  get totalSum(): number {
    return this.products.reduce((sum, item) => sum + Number(item.price) * item.count, 0);
  }
}

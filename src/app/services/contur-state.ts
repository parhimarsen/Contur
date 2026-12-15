import { computed, Injectable, signal } from '@angular/core';
import { TodoItem } from '../interfaces/todoItem';
import { INITIAL_HOSPITAL_ITEMS, INITIAL_IT_ITEMS } from '../data/contur-initial.data';

@Injectable({
  providedIn: 'root'
})
export class ConturStateService {
  // 1. Приватный сигнал с исходным массивом данных
  //Посмотри каким образом считываются штрихкоды с листа
  private readonly _hospitalItems = signal<TodoItem[]>(INITIAL_HOSPITAL_ITEMS);
  //от Виолетты
  protected readonly _itemsIT = signal<TodoItem[]>(INITIAL_IT_ITEMS);

  public readonly hospitalItems = this._hospitalItems.asReadonly();
  public readonly itemsIT = this._itemsIT.asReadonly();

  // Выносим отсортированные списки прямо в сервис
  public readonly sortedHospitalItems = computed(() => this.sortTodos(this._hospitalItems()));
  public readonly sortedItItems = computed(() => this.sortTodos(this._itemsIT()));

  private sortTodos(list: TodoItem[]): TodoItem[] {
    return [...list].sort((a, b) => Number(a.status) - Number(b.status));
  }
}

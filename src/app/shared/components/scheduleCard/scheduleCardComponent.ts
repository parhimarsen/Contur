import { Component, input, model, output, signal } from '@angular/core';
import { Schedule } from '../../../app';

@Component({
  selector: 'app-schedule-card',
  standalone: true,
  templateUrl: './scheduleCardComponent.html',
  styleUrl: './scheduleCardComponent.scss',
})
export class ScheduleCardComponent {
  scheduleData = input<Schedule>();
  // Работает и как input(), и как writable signal!
  isDarkTheme = model<boolean>(false);

  statusToggle = output<number>();

  // Состояние блока «Подробнее» (по умолчанию свёрнут)
  isDetailsOpen = signal(false);

  // Состояние тёмной темы (по умолчанию выключена)

  toggleDetails(): void {
    this.isDetailsOpen.update((value) => !value);
  }

  toggleTheme(): void {
    this.isDarkTheme.update((value) => !value);
  }

  // Метод вызывается при клике на задачу/чекбокс в шаблоне
  onToggleItemStatus(index: number): void {
    this.statusToggle.emit(index);
  }
}

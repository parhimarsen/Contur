import { Component, Input, signal } from '@angular/core';
import { Schedule } from '../../../app';

@Component({
  selector: 'app-schedule-card',
  standalone: true,
  templateUrl: './scheduleCardComponent.html',
  styleUrl: './scheduleCardComponent.scss'
})
export class ScheduleCardComponent {
  @Input({ required: true }) scheduleData!: Schedule;
  
  // Состояние блока «Подробнее» (по умолчанию свёрнут)
  isDetailsOpen = signal(false);

  // Состояние тёмной темы (по умолчанию выключена)
  isDarkTheme = signal(false);

  toggleDetails(): void {
    this.isDetailsOpen.update(value => !value);
  }

  toggleTheme(): void {
    this.isDarkTheme.update(value => !value);
  }
}

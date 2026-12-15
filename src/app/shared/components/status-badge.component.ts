import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Statuses } from '../../models/constants/Statuses';
import { StatusConfig } from '../../configs/StatusConfig';

type ActionStatus = typeof Statuses[keyof typeof Statuses];

const STATUS_MAP: Record<ActionStatus, StatusConfig> = {
    completed: { label: 'Готово', cssClass: 'badge--completed' },
    paused: { label: 'Ожидает', cssClass: 'badge--paused' },
    closed: { label: 'Закрыто', cssClass: 'badge--closed' },
    cancelled: { label: 'Отменено', cssClass: 'badge--cancelled' },
    issued: { label: 'С ошибкой', cssClass: 'badge--issued' },
    scheduled: { label: 'Запланировано', cssClass: 'badge--scheduled' }
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="badge" [class]="config().cssClass">
      <img 
        class="badge__icon" 
        [src]="iconUrl()" 
        [alt]="config().label"
        width="16" 
        height="16"
      />

      <span class="badge__label">{{ config().label }}</span>

      @if (status() === 'paused' && dateLabel()) {
        <span class="badge__date">до {{ dateLabel() }}</span>
      }
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      white-space: nowrap;
    }

    .badge__icon {
      display: block;
      flex-shrink: 0;
    }

    .badge__date {
      opacity: 0.85;
      font-size: 12px;
      border-left: 1px solid currentColor;
      padding-left: 6px;
    }
  `]
})
export class StatusBadgeComponent {
  status = input.required<ActionStatus>();
  dateLabel = input<string | null>(null);

  protected readonly config = computed(() => STATUS_MAP[this.status()]);
  protected readonly iconUrl = computed(() => `icons/${this.status()}.svg`);
}
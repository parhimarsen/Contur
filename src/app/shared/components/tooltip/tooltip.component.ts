import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip',
  standalone: true,
  template: `<div class="tooltip-box">{{ text() }}</div>`,
  styles: [`
    :host {
      position: absolute;
      z-index: 1000;
      pointer-events: none; /* Чтобы тултип не перехватывал курсор */
    }

    .tooltip-box {
      background-color: #222;
      color: #fff;
      padding: 6px 10px;
      border-radius: 4px;
      font-size: 13px;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
      animation: fadeIn 0.15s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class TooltipComponent {
  text = signal('');
}
import { Component, Input } from '@angular/core';
import { MonthlyExpenseReport } from '../../../../app';
import { DatePipe, DecimalPipe, NgTemplateOutlet } from '@angular/common';

@Component({
  imports: [DatePipe, DecimalPipe, NgTemplateOutlet],
  selector: 'app-expense-receipt-component',
  styleUrl: './expense-receipt-component.scss',
  templateUrl: './expense-receipt-component.html',
})
export class ExpenseReceiptComponent {
  // Передаём сюда загруженный из localStorage отчёт за выбранный месяц
  @Input() report: MonthlyExpenseReport | null = null;

  public printReceipt(): void {
    window.print();
  }
}

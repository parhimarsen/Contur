import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  ComponentRef,
  ViewContainerRef,
  inject,
  OnDestroy,
} from '@angular/core';
import { TooltipComponent } from '../../components/tooltip/tooltip.component';


@Directive({
  selector: '[appTooltip]',
  standalone: true,
})
export class TooltipDirective implements OnDestroy {
  @Input('appTooltip') text = '';

  private el = inject(ElementRef);
  private vcr = inject(ViewContainerRef);
  private tooltipRef: ComponentRef<TooltipComponent> | null = null;

  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (!this.text || this.tooltipRef) return;

    // Создаем компонент тултипа
    this.tooltipRef = this.vcr.createComponent(TooltipComponent);
    this.tooltipRef.instance.text.set(this.text);

    // Переносим в body, чтобы избежать проблем с z-index и overflow: hidden
    const hostElem = this.tooltipRef.location.nativeElement;
    document.body.appendChild(hostElem);

    this.setPosition(hostElem);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.destroyTooltip();
  }

  private setPosition(tooltipElem: HTMLElement): void {
    const rect = this.el.nativeElement.getBoundingClientRect();
    const scrollY = window.scrollY;
    const scrollX = window.scrollX;

    // Позиционируем сверху по центру элемента (отступ 8px)
    const top = rect.top + scrollY - tooltipElem.offsetHeight - 8;
    const left = rect.left + scrollX + rect.width / 2 - tooltipElem.offsetWidth / 2;

    tooltipElem.style.top = `${top}px`;
    tooltipElem.style.left = `${left}px`;
  }

  private destroyTooltip(): void {
    if (this.tooltipRef) {
      this.tooltipRef.destroy();
      this.tooltipRef = null;
    }
  }

  ngOnDestroy(): void {
    this.destroyTooltip();
  }
}
import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

export interface Highlight {
  blockOfText: string;
  color: string;
}

@Pipe({
  name: 'highlight',
  standalone: true,
})
//У какждой
export class HighlightPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(value: string, highlights: Highlight[]): SafeHtml {
    if (!value || !highlights || highlights.length === 0) {
      return value;
    }

    let replacedValue = value;

    highlights.forEach((item) => {
      if (item.blockOfText && replacedValue.includes(item.blockOfText)) {
        replacedValue = replacedValue.replace(
          item.blockOfText,
          `<span style="color:${item.color}">${item.blockOfText}</span>`,
        );
      }
    });

    //['не обязательно', 'Забрать в 301 кабинете результаты']
    //[36, -1] - 'КТ ОНП, возможно диск нужно купить, не обязательно! Так и получилось, она мне сказала, что диск вам пригодится. Похожа на девушку из ресторана, Аню.'
    //[-1, -1] - ''
    //[-1, 0] - 'Забрать в 301 кабинете результаты, когда пойдёшь сдавать анализы крови!'

    //return replacedValue

    // value = 'Я люблю js и html';
    // blockOfText = [
    //   'js',
    //   'html'
    // ]
    // blockOfText.forEach(
    //   (block) =>
    //     (replacedValue = value.replace(block, `<div style='color:${color}'>${block}</div>`)),
    // );

    // const replacements = [
    //   { target: 'js', with: 'JavaScript' },
    //   { target: 'html', with: 'HTML5' },
    // ];

    // const result = replacements.reduce((replace, item) => {
    //   return acc.replace(item.target, item.with);
    // }, text);

    return this.sanitizer.bypassSecurityTrustHtml(replacedValue);
  }
}

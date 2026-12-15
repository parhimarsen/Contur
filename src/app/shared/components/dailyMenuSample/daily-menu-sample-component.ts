import { Component, computed, output, signal } from '@angular/core';

export interface MealItem {
  id: string;
  mealType: 'Завтрак' | 'Обед' | 'Ужин' | 'Перекус';
  time: string;
  title: string;
  description: string;
  calories: number;
  macros: {
    protein: number;
    fats: number;
    carbs: number;
  };
}

@Component({
  selector: 'daily-menu-sample',
  standalone: true,
  templateUrl: './daily-menu-sample-component.html',
  styleUrl: './daily-menu-sample-component.scss'
})
export class DailyMenuSampleComponent {
  applyMenu = output<MealItem[]>();

  // Пример меню на день (можно расширять или передавать через input())
  sampleMeals = signal<MealItem[]>([
    {
      id: 'm1',
      mealType: 'Завтрак',
      time: '08:30',
      title: 'Овсяная каша с ягодами и орехами',
      description: 'Овсянка на воде или молоке, горсть черники, грецкие орехи и ложка меда.',
      calories: 420,
      macros: { protein: 12, fats: 14, carbs: 60 }
    },
    {
      id: 'm2',
      mealType: 'Перекус',
      time: '11:30',
      title: 'Греческий йогурт и банан',
      description: 'Натуральный йогурт без сахара и один спелый банан.',
      calories: 210,
      macros: { protein: 10, fats: 4, carbs: 32 }
    },
    {
      id: 'm3',
      mealType: 'Обед',
      time: '14:00',
      title: 'Куриная грудка с киноа и овощами',
      description: 'Запеченное филе, отварное киноа и салат из свежих огурцов и томатов с оливковым маслом.',
      calories: 580,
      macros: { protein: 45, fats: 16, carbs: 62 }
    },
    {
      id: 'm4',
      mealType: 'Ужин',
      time: '19:00',
      title: 'Запеченный лосось с брокколи',
      description: 'Стейк лосося на пару или в духовке с соцветиями брокколи и лимонным соком.',
      calories: 490,
      macros: { protein: 36, fats: 28, carbs: 18 }
    }
  ]);

  totalCalories = computed(() => 
    this.sampleMeals().reduce((sum, meal) => sum + meal.calories, 0)
  );

  onApplySample() {
    this.applyMenu.emit(this.sampleMeals());
  }
}

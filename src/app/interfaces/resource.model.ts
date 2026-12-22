import { Category, Comment } from './shared.model';
import { Money } from './external.model';

//Надо разобраться со смыслами литеральных типов
export interface Resource {
  name?: string;
  money?: Money;
  subtext?: string;
  executor?: Category;
  supplier?: Category;
  reciepieId?: string;
  productIds?: string[];
  type: 'material' | 'immaterial' | 'unique' | 'question' | 'important';
  color?: string;
}

export interface ResourceWithCount extends Resource {
  count: number;
}

//Повторить разницу между классом и интерфейсом
//Union Type (литеральный тип)
//insight - outsight, внутреннее пространство, внешнее пространство
export interface LocationData {
  label: string;
  resources: Resource[];
  status: 'insight' | 'outside';
}

export interface Staff {
  name: string;
  material: 'ХБ' | 'Синтетика';
}

export interface Skill {
  name: string;
  category: string;
}
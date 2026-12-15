const Tests = {
  EKG: 'Electrokardiogramma',
  'Analiz mochi obshi': 'Analiz mochi obshi',
} as const;

class Analysis {
  name: typeof Tests;
  constructor(name: typeof Tests) {
    this.name = name;
  }
}
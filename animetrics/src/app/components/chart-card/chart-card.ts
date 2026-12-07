import {
  Component,
  Input,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnChanges,
  OnDestroy
} from '@angular/core';

import Chart from 'chart.js/auto';
import { ChartConfiguration } from 'chart.js';

@Component({
  selector: 'app-chart-card',
  imports: [],
  templateUrl: './chart-card.html',
  styleUrl: './chart-card.css'
})
export class ChartCard implements AfterViewInit, OnChanges, OnDestroy {

  @Input() title: string = '';
  @Input() config!: ChartConfiguration;

  @ViewChild('chartCanvas')
  chartCanvas!: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;

  ngAfterViewInit(): void {
    this.createChart();
  }

  ngOnChanges(): void {
    if (this.chartCanvas) {
      this.createChart();
    }
  }

  createChart(): void {
    if (!this.config) {
      return;
    }

    this.chart?.destroy();

    this.chart = new Chart(
      this.chartCanvas.nativeElement,
      this.config
    );
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}

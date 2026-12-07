import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudioService } from '../../services/studio';
import { AnalyticsService } from '../../services/analytics';
import { ChartCard } from '../../components/chart-card/chart-card';
import { ChartConfiguration } from 'chart.js';

interface StudioStats {
  name: string;
  count: number;
  averageScore: number | null;
  averagePopularity: number | null;
  averageEpisodes: number | null;
  ratedCount: number;
  anime: any[];
}

@Component({
  selector: 'app-studios',
  imports: [CommonModule, FormsModule, ChartCard],
  templateUrl: './studios.html',
  styleUrl: './studios.css'
})
export class Studios implements OnInit {

  selectedStudioA = 'MAPPA';
  selectedStudioB = 'ufotable';

  studioOptions = [
    'MAPPA',
    'ufotable',
    'Kyoto Animation',
    'Madhouse',
    'Bones',
    'Wit Studio',
    'A-1 Pictures',
    'CloverWorks',
    'Production I.G',
    'Trigger',
    'Toei Animation',
    'Studio Ghibli',
    'Pierrot',
    'Sunrise',
    'Shaft',
    'David Production'
  ];

  studioA!: StudioStats;
  studioB!: StudioStats;

  scoreChart!: ChartConfiguration;
  popularityChart!: ChartConfiguration;
  genreChart!: ChartConfiguration;
  productionChart!: ChartConfiguration;

  loading = false;
  errorMessage = '';

  constructor(
    private studioService: StudioService,
    private analyticsService: AnalyticsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadStudios();
  }

  // Retrieve information about both studios

  loadStudios(): void {

    if (!this.selectedStudioA.trim() ||
        !this.selectedStudioB.trim()) {
      this.errorMessage = 'Please enter both studio names.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.studioService.compareStudios(
      this.selectedStudioA.trim(),
      this.selectedStudioB.trim()
    ).subscribe({

      next: (response) => {

        const first = response.data?.firstStudio;
        const second = response.data?.secondStudio;

        if (!first || !second) {
          this.errorMessage = 'One or both studios could not be found.';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        if (!first.isAnimationStudio ||
            !second.isAnimationStudio) {
          this.errorMessage = 'Please select animation studios.';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        this.studioA = this.calculateStudioStats(first);
        this.studioB = this.calculateStudioStats(second);

        this.createCharts();

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error(error);

        this.errorMessage =
          'Unable to retrieve studio data. Check the studio names and try again.';

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Calculate averages while excluding missing values

  getAverage(values: number[]): number | null {

    if (values.length === 0) {
      return null;
    }

    return values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;
  }

  // Calculate statistics for an individual studio

  calculateStudioStats(studio: any): StudioStats {

    const anime = (studio.media.nodes || [])
      .filter((item: any) => item && !item.isAdult);

    const scores = anime
      .filter((item: any) => item.averageScore != null)
      .map((item: any) => item.averageScore);

    const popularity = anime
      .filter((item: any) => item.popularity != null)
      .map((item: any) => item.popularity);

    const episodes = anime
      .filter((item: any) => item.episodes != null)
      .map((item: any) => item.episodes);

    return {
      name: studio.name,
      count: anime.length,
      averageScore: this.getAverage(scores),
      averagePopularity: this.getAverage(popularity),
      averageEpisodes: this.getAverage(episodes),
      ratedCount: scores.length,
      anime: anime
    };
  }

  // Reusable configuration for comparison charts

  createComparisonChart(
    label: string,
    values: (number | null)[],
    max?: number
  ): ChartConfiguration {

    return {
      type: 'bar',
      data: {
        labels: [
          this.studioA.name,
          this.studioB.name
        ],
        datasets: [{
          label: label,
          data: values,
          backgroundColor: [
            '#8b5cf6',
            '#ec4899'
          ],
          borderRadius: 8,
          maxBarThickness: 100
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            ticks: { color: '#b5b5c9' },
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            max: max,
            ticks: { color: '#b5b5c9' },
            grid: { color: '#303044' }
          }
        }
      }
    };
  }

  // Count anime by release year

  getProductionByYear(animeList: any[]) {

    const counts: Record<number, number> = {};

    animeList.forEach(anime => {

      if (anime.seasonYear != null) {

        const year = anime.seasonYear;

        counts[year] = (counts[year] || 0) + 1;
      }
    });

    return counts;
  }

  // Generate all studio charts

  createCharts(): void {

    // Chart 1: Average score

    this.scoreChart = this.createComparisonChart(
      'Average Score',
      [
        this.studioA.averageScore,
        this.studioB.averageScore
      ],
      100
    );

    // Chart 2: Average popularity

    this.popularityChart = this.createComparisonChart(
      'Average Popularity',
      [
        this.studioA.averagePopularity,
        this.studioB.averagePopularity
      ]
    );

    // Chart 3: Genre specialization

    const genresA = this.analyticsService
      .getGenreDistribution(this.studioA.anime);

    const genresB = this.analyticsService
      .getGenreDistribution(this.studioB.anime);

    const allGenres = Array.from(new Set([
      ...genresA.map(item => item.genre),
      ...genresB.map(item => item.genre)
    ])).sort();

    this.genreChart = {
      type: 'bar',
      data: {
        labels: allGenres,
        datasets: [
          {
            label: this.studioA.name,
            data: allGenres.map(genre =>
              genresA.find(item =>
                item.genre === genre
              )?.count || 0
            ),
            backgroundColor: '#8b5cf6',
            borderRadius: 4
          },
          {
            label: this.studioB.name,
            data: allGenres.map(genre =>
              genresB.find(item =>
                item.genre === genre
              )?.count || 0
            ),
            backgroundColor: '#ec4899',
            borderRadius: 4
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: '#f1f5f9'
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: { color: '#b5b5c9' },
            grid: { color: '#303044' }
          },
          y: {
            ticks: { color: '#b5b5c9' },
            grid: { display: false }
          }
        }
      }
    };

    // Chart 4: Production history within the sample

    const productionA = this.getProductionByYear(
      this.studioA.anime
    );

    const productionB = this.getProductionByYear(
      this.studioB.anime
    );

    const knownYears = [
      ...Object.keys(productionA).map(Number),
      ...Object.keys(productionB).map(Number)
    ];

    const years = knownYears.length > 0
      ? Array.from(
          {
            length:
              Math.max(...knownYears) -
              Math.min(...knownYears) + 1
          },
          (_, i) => Math.min(...knownYears) + i
        )
      : [];

    this.productionChart = {
      type: 'line',
      data: {
        labels: years.map(String),
        datasets: [
          {
            label: this.studioA.name,
            data: years.map(year =>
              productionA[year] || 0
            ),
            borderColor: '#8b5cf6',
            backgroundColor: '#8b5cf6',
            tension: 0.2,
            pointRadius: 4
          },
          {
            label: this.studioB.name,
            data: years.map(year =>
              productionB[year] || 0
            ),
            borderColor: '#ec4899',
            backgroundColor: '#ec4899',
            tension: 0.2,
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: '#f1f5f9'
            }
          }
        },
        scales: {
          x: {
            ticks: { color: '#b5b5c9' },
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: {
              color: '#b5b5c9',
              precision: 0
            },
            grid: { color: '#303044' }
          }
        }
      }
    };
  }
}

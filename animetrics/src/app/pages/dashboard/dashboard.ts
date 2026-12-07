
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnimeService } from '../../services/anime';
import { AnalyticsService } from '../../services/analytics';
import { ChartCard } from '../../components/chart-card/chart-card';
import { ChartConfiguration } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule, ChartCard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  animeList: any[] = [];

  selectedYear: number = 2025;
  selectedSeason: string = 'SPRING';

  genreChart!: ChartConfiguration;
  scoreChart!: ChartConfiguration;
  popularityChart!: ChartConfiguration;

  years = Array.from(
    { length: 27 },
    (_, i) => 2026 - i
  );

  seasons = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];

  totalAnime: number = 0;
  averageScore: number = 0;
  averageEpisodes: number = 0;

  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private animeService: AnimeService,
    private analyticsService: AnalyticsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAnime();
  }

  // Retrieve anime data from AniList
  loadAnime(): void {
    this.loading = true;
    this.errorMessage = '';

    this.animeService.getAnimeBySeason(
      this.selectedYear,
      this.selectedSeason
    ).subscribe({
      next: (response) => {
        this.animeList = response.data.Page.media;

        this.calculateStatistics();
        this.createCharts();

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);

        this.errorMessage = 'Unable to retrieve anime data.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Calculate summary statistics
  calculateStatistics(): void {
    this.totalAnime = this.animeList.length;

    const ratedAnime = this.animeList.filter(
      anime => anime.averageScore != null
    );

    this.averageScore = ratedAnime.length > 0
      ? ratedAnime.reduce(
          (sum, anime) => sum + anime.averageScore, 0
        ) / ratedAnime.length
      : 0;

    const animeWithEpisodes = this.animeList.filter(
      anime => anime.episodes != null
    );

    this.averageEpisodes = animeWithEpisodes.length > 0
      ? animeWithEpisodes.reduce(
          (sum, anime) => sum + anime.episodes, 0
        ) / animeWithEpisodes.length
      : 0;
  }

  // Generate all analytics charts
  createCharts(): void {

    const genres = this.analyticsService
      .getGenreDistribution(this.animeList)
      .slice(0, 10);

    const scores = this.analyticsService
      .getAverageScoreByGenre(this.animeList)
      .slice(0, 10);

    const popularity = this.analyticsService
      .getPopularityVsScore(this.animeList);

    // Chart 1: Genre Distribution
    this.genreChart = {
      type: 'bar',
      data: {
        labels: genres.map(item => item.genre),
        datasets: [{
          label: 'Number of Anime',
          data: genres.map(item => item.count),
          backgroundColor: '#8b5cf6',
          borderRadius: 5
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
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

    // Chart 2: Average Score by Genre
    this.scoreChart = {
      type: 'bar',
      data: {
        labels: scores.map(item => item.genre),
        datasets: [{
          label: 'Average Score',
          data: scores.map(item => item.averageScore),
          backgroundColor: '#ec4899',
          borderRadius: 5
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
            max: 100,
            ticks: { color: '#b5b5c9' },
            grid: { color: '#303044' }
          }
        }
      }
    };

    // Chart 3: Popularity vs. Average Score
    this.popularityChart = {
      type: 'scatter',
      data: {
        datasets: [{
          label: 'Anime',
          data: popularity,
          backgroundColor: '#a78bfa',
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const anime = context.raw as any;

                return [
                  anime.title,
                  `Popularity: ${anime.x}`,
                  `Score: ${anime.y}`
                ];
              }
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Popularity',
              color: '#b5b5c9'
            },
            ticks: { color: '#b5b5c9' },
            grid: { color: '#303044' }
          },
          y: {
            min: 0,
            max: 100,
            title: {
              display: true,
              text: 'Average Score',
              color: '#b5b5c9'
            },
            ticks: { color: '#b5b5c9' },
            grid: { color: '#303044' }
          }
        }
      }
    };
  }
}

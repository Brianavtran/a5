import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnimeService } from '../../services/anime';
import { ChartCard } from '../../components/chart-card/chart-card';
import { ChartConfiguration } from 'chart.js';

interface GenreStats {
  name: string;
  count: number;
  averageScore: number | null;
  averagePopularity: number | null;
  averageEpisodes: number | null;
  ratedCount: number;
}

@Component({
  selector: 'app-genres',
  imports: [CommonModule, FormsModule, ChartCard],
  templateUrl: './genres.html',
  styleUrl: './genres.css'
})
export class Genres implements OnInit {

  animeList: any[] = [];

  selectedYear = 2025;
  selectedSeason = 'SPRING';

  selectedGenreA = 'Action';
  selectedGenreB = 'Romance';

  years = Array.from(
    { length: 27 },
    (_, i) => 2026 - i
  );

  seasons = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];

  genreOptions = [
    'Action',
    'Adventure',
    'Comedy',
    'Drama',
    'Fantasy',
    'Horror',
    'Mahou Shoujo',
    'Mecha',
    'Music',
    'Mystery',
    'Psychological',
    'Romance',
    'Sci-Fi',
    'Slice of Life',
    'Sports',
    'Supernatural',
    'Thriller'
  ];

  genreA!: GenreStats;
  genreB!: GenreStats;

  scoreChart!: ChartConfiguration;
  popularityChart!: ChartConfiguration;
  countChart!: ChartConfiguration;

  loading = false;
  errorMessage = '';

  constructor(
    private animeService: AnimeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAnime();
  }

  loadAnime(): void {
    this.loading = true;
    this.errorMessage = '';

    this.animeService.getAnimeBySeason(
      this.selectedYear,
      this.selectedSeason
    ).subscribe({
      next: (response) => {
        this.animeList = response.data.Page.media;

        this.compareGenres();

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

  getAverage(values: number[]): number | null {
    if (values.length === 0) {
      return null;
    }

    return values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;
  }

  calculateGenreStats(genre: string): GenreStats {

    const matchingAnime = this.animeList.filter(
      anime => anime.genres.includes(genre)
    );

    const scores = matchingAnime
      .filter(anime => anime.averageScore != null)
      .map(anime => anime.averageScore);

    const popularity = matchingAnime
      .filter(anime => anime.popularity != null)
      .map(anime => anime.popularity);

    const episodes = matchingAnime
      .filter(anime => anime.episodes != null)
      .map(anime => anime.episodes);

    return {
      name: genre,
      count: matchingAnime.length,
      averageScore: this.getAverage(scores),
      averagePopularity: this.getAverage(popularity),
      averageEpisodes: this.getAverage(episodes),
      ratedCount: scores.length
    };
  }

  compareGenres(): void {

    this.genreA = this.calculateGenreStats(
      this.selectedGenreA
    );

    this.genreB = this.calculateGenreStats(
      this.selectedGenreB
    );

    this.createCharts();
  }

  createComparisonChart(
    label: string,
    values: (number | null)[],
    max?: number
  ): ChartConfiguration {

    return {
      type: 'bar',
      data: {
        labels: [
          this.genreA.name,
          this.genreB.name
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
            ticks: {
              color: '#b5b5c9'
            },
            grid: {
              display: false
            }
          },
          y: {
            beginAtZero: true,
            max: max,
            ticks: {
              color: '#b5b5c9'
            },
            grid: {
              color: '#303044'
            }
          }
        }
      }
    };
  }

  createCharts(): void {

    this.scoreChart = this.createComparisonChart(
      'Average Score',
      [
        this.genreA.averageScore,
        this.genreB.averageScore
      ],
      100
    );

    this.popularityChart = this.createComparisonChart(
      'Average Popularity',
      [
        this.genreA.averagePopularity,
        this.genreB.averagePopularity
      ]
    );

    this.countChart = this.createComparisonChart(
      'Number of Anime',
      [
        this.genreA.count,
        this.genreB.count
      ]
    );
  }
}
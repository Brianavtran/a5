import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExplorerService } from '../../services/explorer';

@Component({
  selector: 'app-explorer',
  imports: [CommonModule, FormsModule],
  templateUrl: './explorer.html',
  styleUrl: './explorer.css'
})
export class Explorer implements OnInit {

  animeList: any[] = [];

  searchText = '';
  selectedGenre = '';
  selectedYear: number | null = null;
  selectedFormat = '';
  selectedSort = 'POPULARITY_DESC';

  currentPage = 1;
  lastPage = 1;
  hasNextPage = false;

  loading = false;
  errorMessage = '';

  selectedAnime: any = null;

  years = Array.from(
    { length: 67 },
    (_, i) => 2026 - i
  );

  genres = [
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

  formats = [
    { label: 'TV', value: 'TV' },
    { label: 'TV Short', value: 'TV_SHORT' },
    { label: 'Movie', value: 'MOVIE' },
    { label: 'OVA', value: 'OVA' },
    { label: 'ONA', value: 'ONA' },
    { label: 'Special', value: 'SPECIAL' },
    { label: 'Music', value: 'MUSIC' }
  ];

  sortOptions = [
    {
      label: 'Most Popular',
      value: 'POPULARITY_DESC'
    },
    {
      label: 'Highest Rated',
      value: 'SCORE_DESC'
    },
    {
      label: 'Newest First',
      value: 'START_DATE_DESC'
    },
    {
      label: 'Oldest First',
      value: 'START_DATE'
    },
    {
      label: 'Title A-Z',
      value: 'TITLE_ROMAJI'
    }
  ];

  constructor(
    private explorerService: ExplorerService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAnime();
  }

  loadAnime(): void {

    this.loading = true;
    this.errorMessage = '';

    this.explorerService.searchAnime(
      this.searchText,
      this.selectedGenre,
      this.selectedYear,
      this.selectedFormat,
      this.selectedSort,
      this.currentPage
    ).subscribe({

      next: (response) => {

        const page = response.data?.Page;

        if (!page) {
          this.errorMessage = 'No data was returned.';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        this.animeList = page.media;
        this.currentPage = page.pageInfo.currentPage;
        this.lastPage = page.pageInfo.lastPage;
        this.hasNextPage = page.pageInfo.hasNextPage;

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(error);

        this.errorMessage =
          'Unable to retrieve anime. Please try again.';

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.selectedAnime = null;
    this.loadAnime();
  }

  resetFilters(): void {

    this.searchText = '';
    this.selectedGenre = '';
    this.selectedYear = null;
    this.selectedFormat = '';
    this.selectedSort = 'POPULARITY_DESC';

    this.applyFilters();
  }

  nextPage(): void {

    if (this.hasNextPage && !this.loading) {
      this.currentPage++;
      this.loadAnime();
    }
  }

  previousPage(): void {

    if (this.currentPage > 1 && !this.loading) {
      this.currentPage--;
      this.loadAnime();
    }
  }

  selectAnime(anime: any): void {
    this.selectedAnime = anime;
  }

  closeDetails(): void {
    this.selectedAnime = null;
  }
}

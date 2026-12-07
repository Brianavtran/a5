import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {

  getGenreDistribution(animeList: any[]) {
    const genreCounts: Record<string, number> = {};

    animeList.forEach(anime => {
      anime.genres.forEach((genre: string) => {
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      });
    });

    return Object.entries(genreCounts)
      .map(([genre, count]) => ({
        genre,
        count
      }))
      .sort((a, b) => b.count - a.count);
  }

  getAverageScoreByGenre(animeList: any[]) {
    const genreScores: Record<string, number[]> = {};

    animeList.forEach(anime => {
      if (anime.averageScore == null) {
        return;
      }

      anime.genres.forEach((genre: string) => {
        if (!genreScores[genre]) {
          genreScores[genre] = [];
        }

        genreScores[genre].push(anime.averageScore);
      });
    });

    return Object.entries(genreScores)
      .map(([genre, scores]) => ({
        genre,
        averageScore: scores.reduce(
          (sum, score) => sum + score, 0
        ) / scores.length,
        count: scores.length
      }))
      .sort((a, b) => b.averageScore - a.averageScore);
  }

  getPopularityVsScore(animeList: any[]) {
    return animeList
      .filter(anime => anime.averageScore != null)
      .map(anime => ({
        x: anime.popularity,
        y: anime.averageScore,
        title: anime.title.english || anime.title.romaji
      }));
  }
}
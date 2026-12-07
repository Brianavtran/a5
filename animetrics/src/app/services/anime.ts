import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AnimeService {

  private apiUrl = 'https://graphql.anilist.co';

  constructor(private http: HttpClient) {}

  getAnimeBySeason(
    year: number,
    season: string,
    page: number = 1
  ) {
    const query = `
      query ($year: Int, $season: MediaSeason, $page: Int) {
        Page(page: $page, perPage: 50) {
          pageInfo {
            hasNextPage
            currentPage
            total
          }
          media(
            type: ANIME
            seasonYear: $year
            season: $season
            sort: POPULARITY_DESC
            isAdult: false
          ) {
            id
            title {
              romaji
              english
            }
            coverImage {
              large
            }
            averageScore
            popularity
            episodes
            duration
            genres
            seasonYear
            season
            format
            studios(isMain: true) {
              nodes {
                id
                name
              }
            }
          }
        }
      }
    `;

    const variables = {
      year: year,
      season: season,
      page: page
    };

    return this.http.post<any>(this.apiUrl, {
      query,
      variables
    });
  }
}
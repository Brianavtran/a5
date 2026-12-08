import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ExplorerService {

  private apiUrl = 'https://graphql.anilist.co';

  constructor(private http: HttpClient) {}

  searchAnime(
    search: string,
    genre: string,
    year: number | null,
    format: string,
    sort: string,
    page: number
  ): Observable<any> {

    const query = `
      query (
        $search: String,
        $genre: String,
        $year: Int,
        $format: MediaFormat,
        $sort: [MediaSort],
        $page: Int
      ) {
        Page(page: $page, perPage: 18) {
          pageInfo {
            currentPage
            lastPage
            hasNextPage
          }

          media(
            type: ANIME,
            search: $search,
            genre: $genre,
            seasonYear: $year,
            format: $format,
            sort: $sort,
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
            seasonYear
            genres
            format
            status
            description(asHtml: false)
            siteUrl

            studios(isMain: true) {
              nodes {
                name
              }
            }
          }
        }
      }
    `;

    const variables: any = {
      page: page,
      sort: search.trim()
        ? ['SEARCH_MATCH']
        : [sort]
    };

    if (search.trim()) {
      variables.search = search.trim();
    }

    if (genre) {
      variables.genre = genre;
    }

    if (year !== null) {
      variables.year = year;
    }

    if (format) {
      variables.format = format;
    }

    console.log('Search variables:', variables);

    return this.http.post<any>(this.apiUrl, {
      query,
      variables
    });
  }
}

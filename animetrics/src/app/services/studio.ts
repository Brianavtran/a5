import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StudioService {

  private apiUrl = 'https://graphql.anilist.co';

  constructor(private http: HttpClient) {}

  compareStudios(
    studioA: string,
    studioB: string
  ): Observable<any> {

    const query = `
      query ($studioA: String, $studioB: String) {

        firstStudio: Studio(search: $studioA) {
          ...StudioDetails
        }

        secondStudio: Studio(search: $studioB) {
          ...StudioDetails
        }
      }

      fragment StudioDetails on Studio {
        id
        name
        isAnimationStudio
        siteUrl

        media(
          page: 1,
          perPage: 50,
          isMain: true,
          sort: POPULARITY_DESC
        ) {
          pageInfo {
            hasNextPage
          }

          nodes {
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
            genres
            seasonYear
            isAdult
          }
        }
      }
    `;

    return this.http.post<any>(this.apiUrl, {
      query,
      variables: {
        studioA,
        studioB
      }
    });
  }
}

import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { environment } from "src/environments/environment";
import { AuthGuard } from "src/app/guards/auth-guard.service";
import { IGenre, IApiResponse } from "../ecommerce.interface";
import { ApiResponseUtils } from "src/app/shared/utils/api-response.utils";

@Injectable({
  providedIn: "root",
})
export class GenresService {
  urlAPI = environment.urlAPI;
  constructor(private http: HttpClient, private authGuard: AuthGuard) {}

  getGenres(): Observable<IGenre[]> {
    const headers = this.getHeaders();
    return this.http
      .get<IApiResponse<any>>(
        `${this.urlAPI}music-genres/withTotalGroups`,
        {
          headers,
        }
      )
      .pipe(
        map((response: IApiResponse<any>) => {
          const genres = ApiResponseUtils.extractData<any>(response);
          return genres.map((g: any) => ({
            ...g,
            idMusicGenre: g.idMusicGenre || g.IdMusicGenre || 0,
            nameMusicGenre: g.nameMusicGenre || g.NameMusicGenre || "",
            totalGroups: g.totalGroups || g.TotalGroups || 0,
          }));
        })
      );
  }

  addGenre(genre: IGenre): Observable<IGenre> {
    const headers = this.getHeaders();
    const body = {
      NameMusicGenre: genre.nameMusicGenre,
    };
    return this.http.post<any>(`${this.urlAPI}music-genres`, body, {
      headers,
    }).pipe(
      map(response => {
        const g = ApiResponseUtils.extractItem<any>(response);
        return {
          ...g,
          idMusicGenre: g.idMusicGenre || g.IdMusicGenre || 0,
          nameMusicGenre: g.nameMusicGenre || g.NameMusicGenre || "",
          totalGroups: g.totalGroups || g.TotalGroups || 0,
        };
      })
    );
  }

  updateGenre(genre: IGenre): Observable<IGenre> {
    const headers = this.getHeaders();
    const body = {
      IdMusicGenre: genre.idMusicGenre,
      NameMusicGenre: genre.nameMusicGenre,
    };
    return this.http.put<any>(
      `${this.urlAPI}music-genres/${genre.idMusicGenre}`,
      body,
      {
        headers,
      }
    ).pipe(
      map(response => {
        const g = ApiResponseUtils.extractItem<any>(response);
        return {
          ...g,
          idMusicGenre: g.idMusicGenre || g.IdMusicGenre || 0,
          nameMusicGenre: g.nameMusicGenre || g.NameMusicGenre || "",
          totalGroups: g.totalGroups || g.TotalGroups || 0,
        };
      })
    );
  }

  deleteGenre(id: number): Observable<IGenre> {
    const headers = this.getHeaders();
    return this.http.delete<IGenre>(`${this.urlAPI}music-genres/${id}`, {
      headers,
    });
  }

  getHeaders(): HttpHeaders {
    const token = this.authGuard.getToken();
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    return headers;
  }
}

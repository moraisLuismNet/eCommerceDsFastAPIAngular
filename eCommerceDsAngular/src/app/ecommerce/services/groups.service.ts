import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable, map } from "rxjs";
import { environment } from "src/environments/environment";
import { AuthGuard } from "src/app/guards/auth-guard.service";
import { IGroup } from "../ecommerce.interface";
import { ApiResponseUtils } from "src/app/shared/utils/api-response.utils";

@Injectable({
  providedIn: "root",
})
export class GroupsService {
  urlAPI = environment.urlAPI;
  constructor(private http: HttpClient, private authGuard: AuthGuard) {}

  getAll(): Observable<IGroup[]> {
    const headers = this.getHeaders();
    return this.http
      .get<any>(`${this.urlAPI}groups`, {
        headers,
      })
      .pipe(
        map((response) => {
          const groups = ApiResponseUtils.extractData<any>(response);
          return groups.map((g: any) => ({
            ...g,
            idGroup: g.idGroup || g.IdGroup || 0,
            imageGroup: g.imageGroup || g.ImageGroup || "",
            nameGroup: g.nameGroup || g.NameGroup || "",
            musicGenreId: g.musicGenreId || g.MusicGenreId || 0,
            musicGenre: g.musicGenre || g.MusicGenre || "",
            nameMusicGenre: g.nameMusicGenre || g.NameMusicGenre || "",
            recordCount: g.TotalRecords || g.totalRecords || 0,
          }));
        })
      );
  }

  add(group: IGroup): Observable<IGroup> {
    const headers = this.getHeaders();
    const body = {
      NameGroup: group.nameGroup,
      ImageGroup: group.imageGroup || "https://imgur.com/Zemqvh3.png",
      MusicGenreId: group.musicGenreId,
    };
    return this.http.post<IGroup>(`${this.urlAPI}groups`, body, {
      headers,
    });
  }

  update(group: IGroup): Observable<IGroup> {
    const headers = this.getHeaders();
    const body = {
      NameGroup: group.nameGroup,
      ImageGroup: group.imageGroup || "https://imgur.com/Zemqvh3.png",
      MusicGenreId: group.musicGenreId,
    };

    return this.http.put<IGroup>(
      `${this.urlAPI}groups/${group.idGroup}`,
      body,
      { headers }
    );
  }

  delete(id: number): Observable<IGroup> {
    const headers = this.getHeaders();
    return this.http.delete<IGroup>(`${this.urlAPI}groups/${id}`, {
      headers,
    });
  }

  getName(idGroup: string | number): Observable<string> {
    const headers = this.getHeaders();
    return this.http
      .get<any>(`${this.urlAPI}groups/${idGroup}`, { headers })
      .pipe(
        map((response) => {
          const group = ApiResponseUtils.extractItem<any>(response);
          return group?.nameGroup || "";
        })
      );
  }

  getHeaders(): HttpHeaders {
    const token = this.authGuard.getToken();
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    return headers;
  }
}
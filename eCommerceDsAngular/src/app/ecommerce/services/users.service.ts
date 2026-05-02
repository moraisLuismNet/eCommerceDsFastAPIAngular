import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { catchError, map, Observable, of, tap } from "rxjs";
import { IUser } from "../ecommerce.interface";
import { environment } from "src/environments/environment";
import { ApiResponseUtils } from "../../shared/utils/api-response.utils";
import { AuthGuard } from "../../guards/auth-guard.service";

@Injectable({
  providedIn: "root",
})
export class UsersService {
  private readonly urlAPI = environment.urlAPI;

  constructor(private http: HttpClient, private authGuard: AuthGuard) {}

  private getHeaders(): HttpHeaders {
    const token = this.authGuard.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  getAll(): Observable<IUser[]> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${this.urlAPI}users`, { headers }).pipe(
      map((response) => {
        const users = ApiResponseUtils.extractData<any>(response);
        return users.map((user: any) => ({
          ...user,
          email: user.email || user.Email || "",
          role: user.role || user.Role || "",
        }));
      }),
      catchError((error) => {
        console.error("Error in the request:", error);
        return of([]);
      })
    );
  }

  delete(email: string): Observable<any> {
    const headers = this.getHeaders();
    return this.http.delete(
      `${this.urlAPI}users/${encodeURIComponent(email)}`,
      { headers }
    );
  }
}

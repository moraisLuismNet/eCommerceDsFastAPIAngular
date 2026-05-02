import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { environment } from "src/environments/environment";
import { ILogin, ILoginResponse } from "../interfaces/login.interface";
import { IRegister } from "../interfaces/register.interface";

@Injectable({
  providedIn: "root",
})
export class AppService {
  urlAPI: string;

  constructor(private http: HttpClient) {
    this.urlAPI = environment.urlAPI;
  }

  login(credentials: ILogin): Observable<ILoginResponse> {
    const body = new HttpParams()
      .set('username', credentials.email || '')
      .set('password', credentials.password || '');
    
    return this.http.post<ILoginResponse>(
      `${this.urlAPI}auth/login`,
      body,
      {
        headers: new HttpHeaders({
          'Content-Type': 'application/x-www-form-urlencoded'
        })
      }
    );
  }

  register(user: IRegister) {
    return this.http.post<any>(`${this.urlAPI}auth/register`, user);
  }
}

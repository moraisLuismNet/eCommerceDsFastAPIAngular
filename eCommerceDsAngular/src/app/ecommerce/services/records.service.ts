import { ApiResponseUtils } from "src/app/shared/utils/api-response.utils";
import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable, tap, map, catchError, throwError } from "rxjs";
import { environment } from "src/environments/environment";
import { AuthGuard } from "src/app/guards/auth-guard.service";
import { IRecord } from "../ecommerce.interface";
import { StockService } from "./stock.service";

@Injectable({
  providedIn: "root",
})
export class RecordsService {
  urlAPI = environment.urlAPI;
  constructor(
    private http: HttpClient,
    private authGuard: AuthGuard,
    private stockService: StockService
  ) {}

  private mapRecord(r: any): IRecord {
    if (!r) return r;
    return {
      ...r,
      idRecord: r.idRecord || r.IdRecord || 0,
      titleRecord: r.titleRecord || r.TitleRecord || "",
      yearOfPublication: r.yearOfPublication || r.YearOfPublication || null,
      price: r.price || r.Price || 0,
      stock: r.stock ?? r.Stock ?? 0,
      discontinued: r.discontinued ?? r.Discontinued ?? false,
      groupId: r.groupId || r.GroupId || null,
      groupName: r.groupName || r.NameGroup || "",
      ImageUrl: r.ImageUrl || r.imageRecord || r.ImageRecord || null,
    };
  }

  getAll(): Observable<IRecord[]> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${this.urlAPI}records`, { headers }).pipe(
      map((response) => {
        const records = ApiResponseUtils.extractData<any>(response);
        return records.map((record) => this.mapRecord(record));
      }),
      tap((records) => {
        records.forEach((record) => {
          this.stockService.notifyStockUpdate(record.idRecord, record.stock);
        });
      })
    );
  }

  add(record: IRecord): Observable<IRecord> {
    const headers = this.getHeaders();
    const body = {
      TitleRecord: record.titleRecord,
      YearOfPublication: record.yearOfPublication,
      Price: record.price,
      Stock: record.stock,
      Discontinued: record.discontinued,
      GroupId: record.groupId,
      ImageRecord: record.ImageUrl || "https://imgur.com/Zemqvh3.png",
    };
    return this.http
      .post<any>(`${this.urlAPI}records`, body, {
        headers,
      })
      .pipe(
        map((response) => {
          const r = ApiResponseUtils.extractItem<any>(response);
          return this.mapRecord(r);
        }),
        tap((newRecord: IRecord) => {
          this.stockService.notifyStockUpdate(
            newRecord.idRecord,
            newRecord.stock
          );
        })
      );
  }

  update(record: IRecord): Observable<IRecord> {
    const headers = this.getHeaders();
    const body = {
      IdRecord: record.idRecord,
      TitleRecord: record.titleRecord,
      YearOfPublication: record.yearOfPublication,
      Price: record.price,
      Stock: record.stock,
      Discontinued: record.discontinued,
      GroupId: record.groupId,
      ImageRecord: record.ImageUrl || "https://imgur.com/Zemqvh3.png",
    };

    return this.http
      .put<any>(`${this.urlAPI}records/${record.idRecord}`, body, { headers })
      .pipe(
        map((response) => {
          const r = ApiResponseUtils.extractItem<any>(response);
          return this.mapRecord(r);
        }),
        tap((updatedRecord: IRecord) => {
          this.stockService.notifyStockUpdate(
            updatedRecord.idRecord,
            updatedRecord.stock
          );
        })
      );
  }

  delete(id: number): Observable<IRecord> {
    const headers = this.getHeaders();
    return this.http
      .delete<any>(`${this.urlAPI}records/${id}`, {
        headers,
      })
      .pipe(
        map((response) => {
          const r = ApiResponseUtils.extractItem<any>(response);
          return this.mapRecord(r);
        })
      );
  }

  getByGroup(idGroup: string | number): Observable<IRecord[]> {
    const headers = this.getHeaders();
    return this.http
      .get<any>(`${this.urlAPI}records/group/${idGroup}`, { headers })
      .pipe(
        map((response) => {
          const records = ApiResponseUtils.extractData<any>(response);
          return records.map((record) => this.mapRecord(record));
        }),
        tap((records) => {
          records.forEach((record) => {
            if (record && record.idRecord && record.stock !== undefined) {
              this.stockService.notifyStockUpdate(
                record.idRecord,
                record.stock
              );
            }
          });
        })
      );
  }

  getHeaders(): HttpHeaders {
    const token = this.authGuard.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    });
  }

  decrementStock(idRecord: number): Observable<any> {
    const headers = this.getHeaders();
    const amount = -1;
    return this.http
      .put(
        `${this.urlAPI}records/${idRecord}/updateStock/${amount}`,
        {},
        { headers }
      )
      .pipe(
        tap(() => {
          this.stockService.notifyStockUpdate(idRecord, amount);
        })
      );
  }

  incrementStock(idRecord: number): Observable<any> {
    const headers = this.getHeaders();
    const amount = 1;
    return this.http
      .put(
        `${this.urlAPI}records/${idRecord}/updateStock/${amount}`,
        {},
        { headers }
      )
      .pipe(
        tap(() => {
          this.stockService.notifyStockUpdate(idRecord, amount);
        })
      );
  }

  getById(id: number): Observable<IRecord> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${this.urlAPI}records/${id}`, { headers }).pipe(
      map((response) => {
        const r = ApiResponseUtils.extractItem<any>(response);
        return this.mapRecord(r);
      }),
      tap((record: IRecord) => {
        if (record && record.idRecord && typeof record.stock === "number") {
          this.stockService.notifyStockUpdate(record.idRecord, record.stock);
        }
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }
}

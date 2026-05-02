import { ApiResponseUtils } from "src/app/shared/utils/api-response.utils";
import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import {
  catchError,
  Observable,
  of,
  tap,
  map,
  throwError,
  switchMap,
} from "rxjs";
import { environment } from "src/environments/environment";
import { AuthGuard } from "../../guards/auth-guard.service";
import { ICartDetail, IRecord } from "../ecommerce.interface";
import { UserService } from "../../services/user.service";
import { StockService } from "./stock.service";
import { RecordsService } from "./records.service";

@Injectable({
  providedIn: "root",
})
export class CartDetailService {
  urlAPI = environment.urlAPI;
  private cart: IRecord[] = [];
  constructor(
    private http: HttpClient,
    private authGuard: AuthGuard,
    private userService: UserService,
    private stockService: StockService,
    private recordsService: RecordsService
  ) {}

  getCartItemCount(email: string): Observable<any> {
    // Verify that the email matches the current user
    if (this.userService.email !== email) {
      return of({ totalItems: 0 });
    }
    return this.getAll(email).pipe(
      map((response: any) => {
        const details = ApiResponseUtils.extractData<any>(response);
        const totalItems = details.reduce(
          (sum: number, item: any) => sum + (Number(item.Amount ?? item.amount) || 0),
          0
        );
        return { totalItems };
      }),
      catchError((error) => {
        console.error("Error getting cart item count:", error);
        return of({ totalItems: 0 });
      })
    );
  }

  getAll(email: string): Observable<any> {
    return this.http
      .get(`${this.urlAPI}cart-details/${email}`, { headers: this.getHeaders() })
      .pipe(
        catchError((error) => {
          console.error("Error getting cart details:", error);
          return of({ data: [] });
        })
      );
  }

  getRecord(recordId: number): Observable<IRecord | null> {
    const headers = this.getHeaders();
    return this.http
      .get<any>(`${this.urlAPI}records/${recordId}`, { headers })
      .pipe(
        map((response: any) => ApiResponseUtils.extractItem<IRecord>(response)),
        map((record: any) => {
          const freshStock =
            record.stock !== undefined
              ? +record.stock
              : record.Stock !== undefined
              ? +record.Stock
              : 0;
          return {
            ...record,
            stock: freshStock,
            ImageUrl:
              record.imageRecord || record.ImageUrl || (record as any).imageUrl,
          };
        }),
        catchError((error) => {
          return of(null);
        })
      );
  }

  add(email: string, recordId: number, amount: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http
      .post(
        `${this.urlAPI}cart-details/add/${encodeURIComponent(email)}`,
        { RecordId: recordId, Amount: amount, Price: 0 },
        { headers }
      )
      .pipe(
        switchMap(() => {
          return this.recordsService.getById(recordId);
        }),
        map((updatedRecord: IRecord) => {
          if (updatedRecord) {
            this.stockService.notifyStockUpdate(recordId, updatedRecord.stock);
            return updatedRecord;
          } else {
            throw new Error("Failed to get updated record");
          }
        }),
        catchError((error) => {
          return throwError(() => error);
        })
      );
  }

  remove(email: string, recordId: number, amount: number): Observable<any> {
    if (!email || !recordId) {
      return throwError(() => new Error("Invalid parameters"));
    }

    const headers = this.getHeaders();
    return this.http
      .delete(`${this.urlAPI}cart-details/${encodeURIComponent(email)}`, {
        headers,
        body: { RecordId: recordId, Amount: amount },
      })
      .pipe(
        switchMap(() => {
          return this.recordsService.getById(recordId);
        }),
        map((updatedRecord: IRecord) => {
          if (updatedRecord) {
            this.stockService.notifyStockUpdate(recordId, updatedRecord.stock);
            return updatedRecord;
          }
          return null;
        }),
        catchError((error) => {
          return throwError(() => error);
        })
      );
  }

  updateAmount(detail: ICartDetail): Observable<ICartDetail> {
    return throwError(
      () => new Error("Endpoint not available in current FastAPI for updateAmount")
    );
  }

  updateRecordStock(recordId: number, change: number): Observable<IRecord> {
    if (typeof change !== "number" || isNaN(change)) {
      return throwError(() => new Error("Invalid stock change value"));
    }

    return this.http
      .put<any>(
        `${this.urlAPI}records/${recordId}/updateStock/${change}`,
        {},
        { headers: this.getHeaders() }
      )
      .pipe(
        tap((response) => {
          const newStock = response?.newStock;
          if (typeof newStock === "number" && newStock >= 0) {
            this.stockService.notifyStockUpdate(recordId, newStock);
          } else {
            throw new Error("Received invalid stock value from server");
          }
        }),
        map(
          (response) =>
            ({
              idRecord: recordId,
              stock: response.newStock,
              titleRecord: "",
              yearOfPublication: null,
              ImageUrl: null,
              price: 0,
              discontinued: false,
              groupId: null,
              groupName: "",
              nameGroup: "",
            } as IRecord)
        ),
        catchError((error) => {
          return throwError(
            () => new Error("Failed to update stock. Please try again.")
          );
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

  incrementQuantity(detail: ICartDetail): Observable<ICartDetail> {
    return this.add(this.userService.email || "", detail.recordId, 1).pipe(
      map(() => ({ ...detail, amount: detail.amount + 1 }))
    );
  }

  decrementQuantity(detail: ICartDetail): Observable<ICartDetail> {
    if (detail.amount <= 1) {
      // Do not allow quantities less than 1
      return of(detail); // Return the detail without changes
    }
    return this.remove(this.userService.email || "", detail.recordId, 1).pipe(
      map(() => ({ ...detail, amount: detail.amount - 1 }))
    );
  }

  getByEmail(email: string): Observable<ICartDetail[]> {
    return this.http
      .get<any>(`${this.urlAPI}cart-details/${email}`, {
        headers: this.getHeaders(),
      })
      .pipe(
        map((response) => {
          let cartDetailsArray: ICartDetail[] =
            ApiResponseUtils.extractData<ICartDetail>(response);

          return cartDetailsArray.map((detail: any) => {
            const record = detail.record || detail.Record;
            const freshStock =
              detail.stock !== undefined
                ? +detail.stock
                : detail.Stock !== undefined
                ? +detail.Stock
                : record
                ? record.stock !== undefined
                  ? +record.stock
                  : record.Stock !== undefined
                  ? +record.Stock
                  : 0
                : 0;

            const normalizedRecord = record
              ? {
                  ...record,
                  stock: freshStock,
                  ImageUrl:
                    record.imageRecord || record.ImageUrl || record.imageUrl,
                }
              : null;

            return {
              ...detail,
              idCartDetail: detail.idCartDetail || detail.IdCartDetail,
              cartId: detail.cartId || detail.CartId,
              recordId: detail.recordId || detail.RecordId,
              amount: detail.amount !== undefined ? detail.amount : detail.Amount,
              price: detail.price !== undefined ? detail.price : detail.Price,
              titleRecord: detail.titleRecord || detail.TitleRecord,
              imageRecord: detail.imageRecord || detail.ImageRecord,
              record: normalizedRecord,
              stock: freshStock,
              groupName:
                normalizedRecord?.nameGroup ||
                normalizedRecord?.NameGroup ||
                detail.groupName ||
                detail.GroupName ||
                detail.NameGroup ||
                "N/A",
            };
          });
        }),
        catchError((error) => {
          return throwError(() => error);
        })
      );
  }
}

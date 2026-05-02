import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { environment } from "src/environments/environment";
import { catchError, map, Observable, of, switchMap } from "rxjs";
import { IOrder } from "../ecommerce.interface";
import { ApiResponseUtils } from "src/app/shared/utils/api-response.utils";

import { AuthGuard } from "src/app/guards/auth-guard.service";

@Injectable({
  providedIn: "root",
})
export class OrderService {
  urlAPI = environment.urlAPI;

  constructor(private http: HttpClient, private authGuard: AuthGuard) {}

  private getHeaders(): HttpHeaders {
    const token = this.authGuard.getToken();
    return new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    });
  }

  createOrderFromCart(
    userEmail: string,
    paymentMethod: string
  ): Observable<IOrder> {
    const headers = this.getHeaders();
    return this.http
      .get<any>(`${this.urlAPI}carts/${encodeURIComponent(userEmail)}`, { headers })
      .pipe(
        map((cartResponse) => ApiResponseUtils.extractItem<any>(cartResponse)),
        switchMap((cart) => {
          const body = {
            UserEmail: userEmail,
            CartId: cart?.idCart ?? cart?.IdCart ?? 0,
            PaymentMethod: paymentMethod,
            Total: cart?.totalPrice ?? cart?.TotalPrice ?? 0,
          };
          return this.http.post<any>(
            `${this.urlAPI}orders/create/${encodeURIComponent(userEmail)}`,
            body,
            { headers }
          );
        }),
        map((response) => {
          const orderData = ApiResponseUtils.extractItem<any>(response);
          return this.normalizeOrder(orderData);
        })
      );
  }

  createCheckoutSession(orderId: number, amount: number): Observable<any> {
    const body = { orderId, amount, currency: "eur" };
    return this.http.post<any>(
      `${this.urlAPI}Payment/create-checkout-session`,
      body,
      {
        headers: this.getHeaders(),
      }
    );
  }

  confirmPayment(
    sessionId: string
  ): Observable<{ message: string; orderId: number }> {
    return this.http.post<any>(
      `${this.urlAPI}Payment/confirm`,
      { sessionId },
      {
        headers: this.getHeaders(),
      }
    );
  }

  cancelOrder(orderId: number): Observable<any> {
    return this.http.post<any>(
      `${this.urlAPI}orders/cancel/${orderId}`,
      {},
      {
        headers: this.getHeaders(),
      }
    );
  }

  getAllOrders(): Observable<IOrder[]> {
    return this.http
      .get<any>(`${this.urlAPI}orders`, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          const orders = ApiResponseUtils.extractData<any>(response);
          return orders.map((order: any) => this.normalizeOrder(order));
        }),
        catchError((error) => {
          console.error("Error loading all orders:", error);
          return of([]);
        })
      );
  }

  getOrdersByUserEmail(email: string): Observable<IOrder[]> {
    return this.http
      .get<any>(`${this.urlAPI}orders/${encodeURIComponent(email)}`, {
        headers: this.getHeaders(),
      })
      .pipe(
        map((response) => {
          const orders = ApiResponseUtils.extractData<any>(response);
          return orders.map((order: any) => this.normalizeOrder(order));
        }),
        catchError((error) => {
          console.error("Error processing orders:", error);
          return of([]);
        })
      );
  }

  private normalizeOrder(order: any): IOrder {
    if (!order) {
      return this.getEmptyOrder();
    }

    const details = ApiResponseUtils.extractData<any>(
      order.orderDetails || order.OrderDetails
    );

    return {
      idOrder: order.idOrder ?? order.IdOrder ?? 0,
      orderDate: order.orderDate || order.OrderDate
        ? new Date(order.orderDate || order.OrderDate).toISOString()
        : new Date().toISOString(),
      paymentMethod: order.paymentMethod || order.PaymentMethod || "Unknown",
      total: order.total ?? order.Total ?? 0,
      userEmail: order.userEmail || order.UserEmail || "",
      cartId: order.cartId ?? order.CartId ?? 0,
      orderDetails: Array.isArray(details)
        ? details.map((detail) => this.normalizeOrderDetail(detail))
        : [],
    };
  }

  private normalizeOrderDetail(detail: any) {
    if (!detail) {
      return this.getEmptyOrderDetail();
    }

    return {
      idOrderDetail: detail.idOrderDetail ?? detail.IdOrderDetail ?? 0,
      orderId: detail.orderId ?? detail.OrderId ?? 0,
      recordId: detail.recordId ?? detail.RecordId ?? 0,
      recordTitle:
        detail.recordTitle || detail.RecordTitle || `Record ${detail.recordId || detail.RecordId || "Unknown"}`,
      amount: detail.amount ?? detail.Amount ?? 0,
      price: detail.price ?? detail.Price ?? 0,
      total: detail.total ?? detail.Total ?? ((detail.amount ?? detail.Amount ?? 0) * (detail.price ?? detail.Price ?? 0)),
    };
  }

  private getEmptyOrder(): IOrder {
    return {
      idOrder: 0,
      orderDate: new Date().toISOString(),
      paymentMethod: "",
      total: 0,
      userEmail: "",
      cartId: 0,
      orderDetails: [],
    };
  }

  private getEmptyOrderDetail() {
    return {
      idOrderDetail: 0,
      orderId: 0,
      recordId: 0,
      recordTitle: "Unknown Record",
      amount: 0,
      price: 0,
      total: 0,
    };
  }
}

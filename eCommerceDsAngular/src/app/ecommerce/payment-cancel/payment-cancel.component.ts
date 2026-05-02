import { Component, OnInit, ChangeDetectorRef } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, RouterModule } from "@angular/router";

// Services & Interfaces
import { OrderService } from "../services/order.service";
import { CartService } from "../services/cart.service";
import { UserService } from "src/app/services/user.service";

@Component({
  selector: "app-payment-cancel",
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="cancel-page">
      <div class="status-card">
        <!-- Cancel Icon -->
        <div class="icon-wrapper error">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </div>

        <div class="state-container fade-in">
          <h1>Payment Cancelled</h1>
          <p>
            Your payment process was cancelled. Your items are still reserved in
            your cart.
          </p>

          @if (orderId) {
            <div class="order-info">
              <p><strong>Order ID:</strong> {{ orderId }}</p>
            </div>
          }

          <div class="button-group">
            <a [routerLink]="['/cart-details']" class="btn btn-primary">
              Try Again
            </a>

            <a routerLink="/" class="btn btn-link">Continue Shopping</a>
          </div>
        </div>

        @if (loading) {
          <div class="loading-overlay">
            <div class="spinner"></div>
            <p>Updating your cart...</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .cancel-page {
        min-height: 80vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(
          circle at top right,
          hsl(5, 78%, 95%),
          hsl(25, 100%, 94%)
        );
        padding: 2rem;
      }

      .status-card {
        position: relative;
        background: white;
        border-radius: 24px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.1);
        padding: 3rem;
        width: 100%;
        max-width: 480px;
        text-align: center;
        border: 1px solid rgba(255, 255, 255, 0.5);
        overflow: hidden;
      }

      .icon-wrapper {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1.5rem;
      }

      .icon-wrapper.error {
        background: hsl(5, 100%, 95%);
        color: hsl(5, 84%, 44%);
      }

      .icon-wrapper svg {
        width: 40px;
        height: 40px;
      }

      .state-container h1 {
        font-size: 2rem;
        font-weight: 800;
        color: hsl(220, 15%, 15%);
        margin-bottom: 0.75rem;
        letter-spacing: -0.025em;
      }

      .state-container p {
        color: hsl(220, 15%, 45%);
        line-height: 1.6;
        margin-bottom: 2rem;
      }

      .order-info {
        background: hsl(25, 100%, 97%);
        padding: 1rem;
        border-radius: 12px;
        border: 1px solid hsl(25, 100%, 92%);
        margin-bottom: 2rem;
      }

      .order-info p {
        margin-bottom: 0;
        color: hsl(25, 100%, 30%);
        font-size: 0.95rem;
      }

      .button-group {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .btn {
        padding: 0.875rem 1.5rem;
        border-radius: 12px;
        font-weight: 600;
        font-size: 1rem;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        text-decoration: none;
        display: inline-block;
        border: none;
        cursor: pointer;
      }

      .btn-primary {
        background: hsl(220, 15%, 15%);
        color: white;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      .btn-primary:hover {
        background: hsl(220, 15%, 5%);
        transform: translateY(-1px);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
      }

      .btn-link {
        color: hsl(220, 15%, 35%);
        background: transparent;
      }

      .btn-link:hover {
        background: hsl(220, 15%, 96%);
        color: hsl(220, 15%, 15%);
      }

      .loading-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.9);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 10;
      }

      .spinner {
        width: 40px;
        height: 40px;
        border: 3px solid hsl(5, 100%, 95%);
        border-bottom-color: hsl(5, 84%, 44%);
        border-radius: 50%;
        animation: rotation 1s linear infinite;
        margin-bottom: 1rem;
      }

      @keyframes rotation {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }

      .fade-in {
        animation: fadeIn 0.6s ease-out;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class PaymentCancelComponent implements OnInit {
  orderId: number | null = null;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private cartService: CartService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.queryParamMap.get("orderId");
    if (id) {
      this.orderId = +id;
      this.cancelOrder(this.orderId);
    }
  }

  cancelOrder(id: number): void {
    this.loading = true;
    this.orderService.cancelOrder(id).subscribe({
      next: () => {
        this.loading = false;
        const email = this.userService.email;
        if (email) {
          this.cartService.syncCartWithBackend(email);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error cancelling order:", err);
        this.loading = false;
        // Even on error, we try to sync the cart to ensure consistency
        const email = this.userService.email;
        if (email) {
          this.cartService.syncCartWithBackend(email);
        }
        this.cdr.detectChanges();
      },
    });
  }
}

import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, RouterModule } from "@angular/router";
import { OrderService } from "../services/order.service";
import { CartService } from "../services/cart.service";
import { UserService } from "src/app/services/user.service";

@Component({
  selector: "app-payment-success",
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="success-page">
      <div class="status-card">
        <!-- Success Icon -->
        <div class="icon-wrapper success">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 13l4 4L19 7"
            ></path>
          </svg>
        </div>

        <!-- Loading State -->
        @if (isProcessing) {
          <div class="state-container">
            <div class="spinner"></div>
            <h2>Confirming order...</h2>
            <p>Please wait while we verify your payment details.</p>
          </div>
        }

        <!-- Success State -->
        @if (!isProcessing && !error) {
          <div class="state-container fade-in">
            <h1>Payment Successful!</h1>
            <p>
              Thank you for your order. A confirmation email has been sent to your
              registered address.
            </p>

            <div class="order-info">
              <p><strong>Order ID:</strong> {{ orderId }}</p>
            </div>

            <div class="button-group">
              <a routerLink="/orders" class="btn btn-primary">View My Orders</a>
              <a routerLink="/" class="btn btn-link">Continue Shopping</a>
            </div>
          </div>
        }

        <!-- Error State -->
        @if (error) {
          <div class="state-container fade-in">
            <h1 class="error-text">Verification Failed</h1>
            <p>{{ error }}</p>
            <a routerLink="/" class="btn btn-secondary">Return to Store</a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .success-page {
        min-height: 80vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(
          circle at top right,
          hsl(142, 70%, 95%),
          hsl(142, 70%, 90%)
        );
        padding: 2rem;
      }

      .status-card {
        background: white;
        border-radius: 24px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.1);
        padding: 3rem;
        width: 100%;
        max-width: 480px;
        text-align: center;
        border: 1px solid rgba(255, 255, 255, 0.5);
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

      .icon-wrapper.success {
        background: hsl(142, 76%, 90%);
        color: hsl(142, 76%, 36%);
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

      .state-container h2 {
        font-size: 1.25rem;
        font-weight: 600;
        color: hsl(220, 15%, 25%);
        margin-bottom: 0.5rem;
      }

      .state-container p {
        color: hsl(220, 15%, 45%);
        line-height: 1.6;
        margin-bottom: 2rem;
      }

      .order-info {
        background: hsl(142, 76%, 97%);
        padding: 1rem;
        border-radius: 12px;
        border: 1px solid hsl(142, 76%, 90%);
        margin-bottom: 2rem;
      }

      .order-info p {
        margin-bottom: 0;
        color: hsl(142, 76%, 25%);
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
      }

      .btn-primary {
        background: hsl(142, 76%, 36%);
        color: white;
        box-shadow: 0 4px 12px hsla(142, 76%, 36%, 0.2);
      }

      .btn-primary:hover {
        background: hsl(142, 76%, 30%);
        transform: translateY(-1px);
        box-shadow: 0 6px 16px hsla(142, 76%, 36%, 0.3);
      }

      .btn-secondary {
        background: hsl(220, 15%, 30%);
        color: white;
      }

      .btn-link {
        color: hsl(142, 76%, 36%);
        background: transparent;
      }

      .btn-link:hover {
        background: hsl(142, 76%, 95%);
      }

      .error-text {
        color: hsl(0, 84%, 44%) !important;
      }

      /* Animations */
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

      .spinner {
        width: 48px;
        height: 48px;
        border: 4px solid hsl(142, 76%, 90%);
        border-bottom-color: hsl(142, 76%, 36%);
        border-radius: 50%;
        display: inline-block;
        animation: rotation 1s linear infinite;
        margin-bottom: 1.5rem;
      }

      @keyframes rotation {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class PaymentSuccessComponent implements OnInit {
  orderId: number | null = null;
  isProcessing = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private cartService: CartService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    const queryParams = this.route.snapshot.queryParamMap;
    const sessionId = queryParams.get("session_id");
    const orderIdParam = queryParams.get("orderId");

    // If we already have the orderId in the URL, we can show the success state immediately!
    if (orderIdParam) {
      this.orderId = +orderIdParam;
      this.isProcessing = false;
    } else {
      this.isProcessing = true;
    }

    if (sessionId) {
      // We still call the backend to ensure the order is confirmed,
      // the cart is cleared, and the email is sent.
      this.orderService.confirmPayment(sessionId).subscribe({
        next: (response) => {
          this.isProcessing = false;
          if (response && response.orderId) {
            this.orderId = response.orderId;
            const email = this.userService.email;
            if (email) {
              this.cartService.syncCartWithBackend(email);
            }
          }
        },
        error: (err) => {
          // Only show error if we haven't already confirmed the order via query param
          if (!this.orderId) {
            this.isProcessing = false;
            this.error =
              "Could not verify your payment. Please contact support.";
          }
          console.error("[PaymentSuccess] Confirmation error:", err);
        },
      });
    }
  }
}

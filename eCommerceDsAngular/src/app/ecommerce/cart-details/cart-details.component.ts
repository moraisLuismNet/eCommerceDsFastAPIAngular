import {
  Component,
  OnInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject,
  AfterViewInit,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { Subject, of, forkJoin, Observable, lastValueFrom } from "rxjs";
import {
  takeUntil,
  filter,
  map,
  catchError,
  switchMap,
  tap,
} from "rxjs/operators";

// PrimeNG
import { ButtonModule } from "primeng/button";
import { InputNumberModule } from "primeng/inputnumber";
import { TableModule } from "primeng/table";
import { ProgressSpinnerModule } from "primeng/progressspinner";
import { MessageModule } from "primeng/message";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { DialogModule } from "primeng/dialog";
import { ConfirmationService, MessageService } from "primeng/api";

// Services & Interfaces
import {
  ICartDetail,
  IRecord,
  IGroup,
  GroupResponse,
  ExtendedCartDetail,
} from "../ecommerce.interface";
import { UserService } from "src/app/services/user.service";
import { CartDetailService } from "../services/cart-detail.service";
import { CartService } from "src/app/ecommerce/services/cart.service";
import { OrderService } from "../services/order.service";
import { GroupsService } from "../services/groups.service";

@Component({
  selector: "app-cart-details",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputNumberModule,
    TableModule,
    ProgressSpinnerModule,
    MessageModule,
    ConfirmDialogModule,
    DialogModule,
  ],
  templateUrl: "./cart-details.component.html",
  styleUrls: ["./cart-details.component.css"],
  providers: [ConfirmationService, MessageService],
})
export class CartDetailsComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild("cartContainer") cartContainer!: ElementRef;

  cartDetails: ICartDetail[] = [];
  filteredCartDetails: ExtendedCartDetail[] = [];
  emailUser: string | null = "";
  private readonly destroy$ = new Subject<void>();
  currentViewedEmail: string = "";
  isViewingAsAdmin: boolean = false;
  isCreatingOrder = false;
  alertMessage: string = "";
  alertType: "success" | "error" | null = null;
  loading = false;
  visibleError = false;
  errorMessage = "";
  totalAmount = 0;
  totalPrice = 0;
  totalItems = 0;

  // State for scrolling
  private lastScrollPosition: number = 0;

  private readonly cdr = inject(ChangeDetectorRef);
  private handleScrollBound: (event: Event) => void;

  constructor(
    private readonly cartDetailService: CartDetailService,
    private readonly route: ActivatedRoute,
    private readonly userService: UserService,
    private readonly cartService: CartService,
    private readonly orderService: OrderService,
    private readonly groupsService: GroupsService
  ) {
    // Bind the handleScroll method to maintain the correct 'this' context
    this.handleScrollBound = this.handleScroll.bind(this);
  }

  ngAfterViewInit(): void {
    // Initialize after the view is initialized
  }

  ngOnInit(): void {
    // Initialize scroll tracking
    this.initializeScrollTracking();

    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        const viewingUserEmail = params["viewingUserEmail"];

        if (viewingUserEmail && this.userService.isAdmin()) {
          // Admin
          this.isViewingAsAdmin =
            viewingUserEmail && this.userService.isAdmin();
          this.currentViewedEmail = viewingUserEmail;
          this.isViewingAsAdmin = true;
          this.loadCartDetails(viewingUserEmail).subscribe();
        } else {
          // User viewing their own cart
          this.userService.email$
            .pipe(
              takeUntil(this.destroy$),
              filter((email): email is string => !!email)
            )
            .subscribe((email) => {
              this.currentViewedEmail = email;
              this.isViewingAsAdmin = false;
              this.loadCartDetails(email).subscribe();
            });
        }
      });
  }

  private loadCartDetails(email: string): Observable<ICartDetail[]> {
    // Only show the spinner on the initial load if we don't have data yet
    const isInitialLoad = this.filteredCartDetails.length === 0;
    if (isInitialLoad) {
      this.loading = true;
      this.cdr.markForCheck();
    }

    return this.cartDetailService.getByEmail(email).pipe(
      takeUntil(this.destroy$),
      map((response: any) => {
        if (Array.isArray(response)) {
          return response;
        }
        return response?.$values || response?.Items || [];
      }),
      tap((details) => {
        this.cartDetails = details;
        this.filteredCartDetails = this.getFilteredCartDetails();
        this.updateCartTotals();
        this.cdr.markForCheck();
      }),
      switchMap(() => this.loadRecordDetails()),
      tap(() => {
        if (isInitialLoad) {
          this.loading = false;
        }
        this.cdr.markForCheck();
      }),
      map(() => this.filteredCartDetails),
      catchError((error) => {
        console.error(
          "[CartDetails] CRITICAL ERROR in loadCartDetails stream:",
          error
        );
        this.loading = false;
        this.cdr.markForCheck();
        // Fallback to current state instead of empty array to prevent "no products" flash
        return of(this.filteredCartDetails);
      })
    );
  }

  private loadRecordDetails(): Observable<any> {
    // First we get all the groups to have the names
    return this.groupsService.getAll().pipe(
      takeUntil(this.destroy$),
      switchMap((groupsResponse: IGroup[] | GroupResponse) => {
        const groups = Array.isArray(groupsResponse)
          ? groupsResponse
          : (groupsResponse as GroupResponse)?.$values || [];

        const groupMap = new Map<number, string>();
        groups.forEach((group: IGroup) => {
          if (group?.idGroup) {
            groupMap.set(group.idGroup, group.nameGroup || "");
          }
        });

        if (this.filteredCartDetails.length === 0) {
          return of([]);
        }

        const recordDetails$ = this.filteredCartDetails.map((detail) => {
          return this.cartDetailService.getRecord(detail.recordId).pipe(
            map((record) => ({
              detail,
              record,
              groupName:
                record && record.groupId
                  ? groupMap.get(record.groupId) || ""
                  : "",
            }))
          );
        });

        return forkJoin(recordDetails$);
      }),
      tap((results) => {
        results.forEach(({ detail, record, groupName }) => {
          const index = this.filteredCartDetails.findIndex(
            (d) => d.recordId === detail.recordId
          );

          if (index !== -1) {
            const freshStock = record
              ? +((record as any).stock ?? (record as any).Stock ?? 0)
              : +((this.filteredCartDetails[index] as any).stock ?? 0);

            const updatedDetail = {
              ...this.filteredCartDetails[index],
              stock: freshStock,
              record: record
                ? {
                    ...(this.filteredCartDetails[index].record || {}),
                    ...record,
                    stock: freshStock,
                  }
                : this.filteredCartDetails[index].record,
              groupName:
                groupName ||
                (record as any)?.nameGroup ||
                (record as any)?.NameGroup ||
                this.filteredCartDetails[index].groupName ||
                "",
              titleRecord:
                record?.titleRecord ||
                (record as any)?.TitleRecord ||
                this.filteredCartDetails[index].titleRecord,
              price: record?.price || this.filteredCartDetails[index].price,
              total: this.filteredCartDetails[index].amount * (record?.price || this.filteredCartDetails[index].price || 0),
            } as ExtendedCartDetail;

            this.filteredCartDetails[index] = updatedDetail;
          }
        });

        this.filteredCartDetails = [...this.filteredCartDetails];
        this.updateCartTotals();
        this.cdr.detectChanges();
      })
    );
  }

  trackByRecordId(index: number, item: ExtendedCartDetail): number {
    return item.recordId;
  }

  private getFilteredCartDetails(): ExtendedCartDetail[] {
    if (!Array.isArray(this.cartDetails)) return [];

    return this.cartDetails
      .filter((detail) => detail && +detail.amount > 0)
      .map((detail) => {
        const record = detail.record;
        const topLevelStock = (detail as any).stock;

        // Use top-level stock if present and valid, otherwise fallback to record
        let finalStock =
          topLevelStock !== undefined && topLevelStock !== null
            ? +topLevelStock
            : record?.stock !== undefined
            ? +record.stock
            : 0;

        return {
          ...detail,
          stock: finalStock,
          imageRecord:
            (detail as any).imageRecord || (record as any)?.imageRecord || (record as any)?.ImageUrl,
          groupName: detail.groupName || "N/A",
          total: detail.amount * (detail.price || 0)
        };
      }) as ExtendedCartDetail[];
  }

  async addToCart(detail: ExtendedCartDetail): Promise<void> {
    if (!this.currentViewedEmail || detail.isProcessing) return;
    if ((detail.stock ?? 0) < 1) return;

    // Set processing locally
    this.filteredCartDetails = this.filteredCartDetails.map((item) =>
      item.recordId === detail.recordId ? { ...item, isProcessing: true } : item
    );
    this.cdr.detectChanges();

    try {
      this.clearAlert();
      const index = this.filteredCartDetails.findIndex(
        (d) => d.recordId === detail.recordId
      );

      if (index !== -1) {
        const item = this.filteredCartDetails[index];
        const previousAmount = item.amount;
        const previousStock = item.stock ?? 0;
        const itemPrice = item.price ?? 0;

        // Optimistic update
        this.filteredCartDetails = this.filteredCartDetails.map((d) =>
          d.recordId === detail.recordId
            ? {
                ...d,
                amount: previousAmount + 1,
                stock: previousStock - 1,
                total: (previousAmount + 1) * itemPrice,
              }
            : d
        );

        this.updateCartTotals();
        this.cartService.updateCartNavbar(this.totalItems, this.totalPrice);
        this.cdr.detectChanges();

        await lastValueFrom(
          this.cartDetailService.add(
            this.currentViewedEmail,
            detail.recordId,
            1
          )
        );
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      // Need to find the item again because the array reference changed
      const item = this.filteredCartDetails.find(
        (d) => d.recordId === detail.recordId
      );
      if (item) {
        // Rollback (item exists)
        this.filteredCartDetails = this.filteredCartDetails.map((d) =>
          d.recordId === detail.recordId
            ? {
                ...d,
                amount: d.amount > 0 ? d.amount - 1 : 0,
                stock: d.stock !== undefined ? d.stock + 1 : 0, // Basic rollback
                total: d.amount > 0 ? (d.amount - 1) * (d.price ?? 0) : 0,
              }
            : d
        );
        this.updateCartTotals();
        this.cartService.updateCartNavbar(this.totalItems, this.totalPrice);
      }
      this.showAlert("Failed to add product to cart", "error");
    } finally {
      this.filteredCartDetails = this.filteredCartDetails.map((item) =>
        item.recordId === detail.recordId
          ? { ...item, isProcessing: false }
          : item
      );
      this.cdr.detectChanges();
    }
  }

  async removeRecord(detail: ExtendedCartDetail): Promise<void> {
    if (!this.currentViewedEmail || detail.amount <= 0 || detail.isProcessing)
      return;

    try {
      this.clearAlert();

      // Combined Processing + Optimistic Update
      let itemToUpdate = this.filteredCartDetails.find(
        (d) => d.recordId === detail.recordId
      );
      if (!itemToUpdate) return;

      const newAmount = itemToUpdate.amount - 1;

      if (newAmount === 0) {
        // If removing last item, we still want to show processing or just remove it instantly
        this.filteredCartDetails = this.filteredCartDetails.filter(
          (d) => d.recordId !== detail.recordId
        );
      } else {
        this.filteredCartDetails = this.filteredCartDetails.map((item) => {
          if (item.recordId === detail.recordId) {
            const itemPrice = item.price ?? 0;
            return {
              ...item,
              isProcessing: true,
              amount: newAmount,
              stock: (item.stock ?? 0) + 1,
              total: newAmount * itemPrice,
            };
          }
          return item;
        });
      }

      this.updateCartTotals();
      this.cartService.updateCartNavbar(this.totalItems, this.totalPrice);
      this.cdr.detectChanges();

      await lastValueFrom(
        this.cartDetailService.remove(
          this.currentViewedEmail,
          detail.recordId,
          1
        )
      );
      this.showAlert("Product removed from cart", "success");
    } catch (error) {
      console.error("Error removing from cart:", error);
      // Rollback logic is already complex because item might be gone
      // For simplicity, if it was 0, we'd have to re-fetch or re-add
      // But clearing isProcessing is the priority here to unhang
      this.showAlert("Failed to remove product from cart", "error");

      // Attempt generic rollback if still in list
      this.filteredCartDetails = this.filteredCartDetails.map((d) =>
        d.recordId === detail.recordId
          ? {
              ...d,
              amount: d.amount + 1,
              stock: d.stock !== undefined ? d.stock - 1 : 0,
              total: (d.amount + 1) * (d.price ?? 0),
            }
          : d
      );
      this.updateCartTotals();
      this.cartService.updateCartNavbar(this.totalItems, this.totalPrice);
    } finally {
      this.filteredCartDetails = this.filteredCartDetails.map((item) =>
        item.recordId === detail.recordId
          ? { ...item, isProcessing: false }
          : item
      );
      this.cdr.detectChanges();
    }
  }

  private updateCartTotals(): void {
    this.totalItems = this.filteredCartDetails.reduce(
      (sum, d) => sum + d.amount,
      0
    );
    this.totalAmount = this.totalItems;
    this.totalPrice = this.filteredCartDetails.reduce(
      (sum, d) => sum + (d.price || 0) * d.amount,
      0
    );
    // Navbar update removed - called explicitly in add/remove methods
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    // Clean up any scroll listeners
    if (this.handleScrollBound) {
      window.removeEventListener("scroll", this.handleScrollBound);
    }
  }

  private initializeScrollTracking(): void {
    if (this.cartContainer && this.cartContainer.nativeElement) {
      // Save initial scroll position
      this.lastScrollPosition = window.scrollY;

      // Add a listener for the scroll event
      window.addEventListener("scroll", this.handleScrollBound, {
        passive: true,
      });
    }
  }

  private handleScroll = (): void => {
    const currentScroll = window.scrollY;
    const cartElement = this.cartContainer?.nativeElement;

    if (cartElement) {
      // Hide/show elements based on scroll position
      if (currentScroll > 100 && currentScroll > this.lastScrollPosition) {
        // Scrolling down
        cartElement.classList.add("scrolling-down");
      } else {
        cartElement.classList.remove("scrolling-down");
      }

      this.lastScrollPosition = currentScroll;
    }
  };

  async createOrder(): Promise<void> {
    if (!this.currentViewedEmail || this.isViewingAsAdmin) return;

    this.isCreatingOrder = true;
    this.clearAlert();

    try {
      const paymentMethod = "Stripe";
      const order = await lastValueFrom(
        this.orderService.createOrderFromCart(
          this.currentViewedEmail,
          paymentMethod
        )
      );

      if (order && order.idOrder) {
        const session = await lastValueFrom(
          this.orderService.createCheckoutSession(order.idOrder, order.total)
        );

        if (session && (session.url || session.sessionUrl)) {
          window.location.href = session.url || session.sessionUrl; // Redirect to Stripe
        } else {
          console.error(
            "[CartDetails] Session URL missing in response:",
            session
          );
          throw new Error("Failed to create Stripe session: URL missing");
        }
      } else {
        console.error(
          "[CartDetails] Order creation returned invalid data:",
          order
        );
        throw new Error("Order creation failed: No order ID received");
      }
    } catch (error: any) {
      console.error("[CartDetails] CRITICAL Payment Error:", error);
      console.error("[CartDetails] Error response details:", error.error);
      const errorMsg =
        error.error?.message || error.message || "Failed to proceed to payment";
      this.showAlert(errorMsg, "error");
    } finally {
      this.isCreatingOrder = false;
      this.cdr.detectChanges();
    }
  }

  private showAlert(message: string, type: "success" | "error"): void {
    this.alertMessage = message;
    this.alertType = type;

    // Hide the message after 5 seconds
    setTimeout(() => this.clearAlert(), 5000);
  }

  private clearAlert(): void {
    this.alertMessage = "";
    this.alertType = null;
  }
}

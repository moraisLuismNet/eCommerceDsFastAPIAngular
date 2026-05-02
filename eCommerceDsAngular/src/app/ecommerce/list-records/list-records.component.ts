import {
  Component,
  OnInit,
  ViewChild,
  afterNextRender,
  ElementRef,
  inject,
  DestroyRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, ParamMap } from "@angular/router";
import { of, throwError } from "rxjs";
import { finalize, switchMap, map, catchError, take } from "rxjs/operators";

// PrimeNG
import { ConfirmationService, MessageService } from "primeng/api";
import { CardModule } from "primeng/card";
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";
import { DialogModule } from "primeng/dialog";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { TooltipModule } from "primeng/tooltip";
import { MessageModule } from "primeng/message";
import { ProgressSpinnerModule } from "primeng/progressspinner";
import { TableModule } from "primeng/table";
import { InputNumberModule } from "primeng/inputnumber";

// Components

import { FooterComponent } from "src/app/shared/footer/footer.component";

// Services
import { IRecord } from "../ecommerce.interface";
import { RecordsService } from "../services/records.service";
import { GroupsService } from "../services/groups.service";
import { CartService } from "../services/cart.service";
import { StockService } from "../services/stock.service";
import { UserService } from "../../services/user.service";
import { AuthGuard } from "src/app/guards/auth-guard.service";

@Component({
  selector: "app-listrecords",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    DialogModule,
    ConfirmDialogModule,
    TableModule,
    TooltipModule,
    MessageModule,
    ProgressSpinnerModule,
    InputNumberModule,

    FooterComponent,
  ],
  templateUrl: "./list-records.component.html",
  providers: [ConfirmationService, MessageService],
})
export class ListrecordsComponent implements OnInit {
  records: IRecord[] = [];
  filteredRecords: IRecord[] = [];
  paginatedRecords: IRecord[] = [];
  searchText: string = "";
  cart: IRecord[] = [];
  groupId: string | null = null;
  groupName: string = "";
  errorMessage: string = "";
  visibleError: boolean = false;
  visiblePhoto: boolean = false;
  photo: string = "";
  cartItemsCount: number = 0;
  isAddingToCart = false;
  loading: boolean = false;
  cartEnabled: boolean = false;
  private readonly destroyRef = inject(DestroyRef);
  groups: any[] = [];
  private resizeObserver: ResizeObserver | undefined;

  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 6;
  totalPages: number = 0;

  record: IRecord = {
    idRecord: 0,
    titleRecord: "",
    yearOfPublication: null,
    ImageUrl: null,
    price: 0,
    stock: 0,
    discontinued: false,
    groupId: null,
    groupName: "",
    nameGroup: "",
  };
  userEmail: string | null = null;
  @ViewChild("recordsContainer") recordsContainer!: ElementRef<HTMLElement>;
  // Services injected using inject()
  private readonly recordsService = inject(RecordsService);
  private readonly groupsService = inject(GroupsService);
  private readonly route = inject(ActivatedRoute);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly cartService = inject(CartService);
  private readonly userService = inject(UserService);
  private readonly stockService = inject(StockService);
  private readonly authGuard = inject(AuthGuard);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor() {
    // Setup afterNextRender for visual updates
    afterNextRender(() => {
      this.updateListVisuals();
    });
  }

  ngAfterViewInit(): void {
    this.initializeList();
    this.setupIntersectionObserver();
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params: ParamMap) => {
        const idGroup = params.get("idGroup");
        if (idGroup) {
          this.groupId = idGroup;
          this.loadRecords(idGroup);
        } else {
          this.errorMessage = "No group ID provided";
          this.visibleError = true;
        }
      });

    // Only configure subscriptions if the user is authenticated
    if (this.authGuard.isLoggedIn()) {
      this.setupSubscriptions();
      this.userEmail = this.authGuard.getUser();
      this.checkCartStatus();
    }

    // Stock and Cart subscriptions moved to setupSubscriptions

    // Cart subscription moved to setupSubscriptions for consistency and to avoid search reset
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  checkCartStatus() {
    if (!this.userEmail) {
      this.cartEnabled = false;
      return;
    }

    this.cartService.getStatus(this.userEmail).subscribe({
      next: (status: { enabled: boolean }) => {
        this.cartEnabled = status.enabled;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error("Error checking cart status:", error);
        this.cartEnabled = true;
        this.cdr.markForCheck();
      },
    });
  }

  private setupSubscriptions(): void {
    this.cartService.cart$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((cartItems) => {
        // Update cart status for all records in place to preserve filters and pagination
        const updateArray = (recordArray: IRecord[]) => {
          recordArray.forEach((record) => {
            const cartItem = cartItems.find(
              (item: IRecord) => item.idRecord === record.idRecord
            );
            if (cartItem) {
              record.amount = cartItem.amount;
              record.inCart = true;
            } else {
              record.amount = 0;
              record.inCart = false;
            }
          });
        };

        updateArray(this.records);
        updateArray(this.filteredRecords);

        // Update the current slice shown in the UI
        this.updatePaginatedRecords();
        this.cdr.markForCheck();
      });

    // Subscribe to stock updates
    this.stockService.stockUpdate$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ recordId, newStock }) => {
        if (typeof newStock !== "number") {
          console.error("Invalid stock value received:", newStock);
          return;
        }
        // Update stock in both records and filteredRecords arrays
        [this.records, this.filteredRecords].forEach((recordArray) => {
          const record = recordArray.find((r) => r.idRecord === recordId);
          if (record) {
            record.stock = newStock;
          }
        });
        this.cdr.markForCheck();
      });

    // Subscribe to cart item count
    this.cartService.cartItemCount$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (count) => {
          this.cartItemsCount = count;
        },
        error: (error) => {
          console.error("Error in cart item count subscription:", error);
        },
      });

    // Subscribe to user email changes
    this.userService.emailUser$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (email: string | null) => {
          this.userEmail = email;
        },
        error: (error: any) => {
          console.error("Error in email subscription:", error);
        },
      });
  }

  isLoggedIn(): boolean {
    return !!sessionStorage.getItem("user");
  }

  isAdmin(): boolean {
    return this.userService.isAdmin();
  }

  loadRecords(idGroup: string): void {
    this.loading = true;
    this.errorMessage = "";
    this.visibleError = false;

    // First we synchronize the cart with the backend
    if (this.userEmail) {
      this.cartService.syncCartWithBackend(this.userEmail);
    }

    this.recordsService
      .getByGroup(idGroup)
      .pipe(
        switchMap((records: IRecord[]) => {
          if (!records || records.length === 0) {
            this.errorMessage = "No records found for this group";
            this.visibleError = true;
            return of([]);
          }

          this.records = records;
          // Get current cart items ONCE to initialize status
          // Subsequent updates are handled by the separate cart$ subscription
          return this.cartService.getCartItems().pipe(
            take(1),
            map((cartItems: IRecord[]) => {
              // Update cart status for each record
              this.records.forEach((record) => {
                const cartItem = cartItems.find(
                  (item) => item.idRecord === record.idRecord
                );
                if (cartItem) {
                  record.inCart = true;
                  record.amount = cartItem.amount;
                } else {
                  record.inCart = false;
                  record.amount = 0;
                }
              });
              return this.records;
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({
        next: (records: IRecord[]) => {
          this.getGroupName(idGroup);
          this.filterRecords();
          this.cdr.detectChanges();
        },
        error: (error: any) => {
          console.error("Error loading records:", error);
          this.errorMessage = "Error loading records";
          this.visibleError = true;
          this.cdr.detectChanges();
        },
      });
  }

  getGroupName(idGroup: string): void {
    this.groupsService
      .getName(idGroup)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (nameGroup: string) => {
          this.groupName = nameGroup;
          this.cdr.detectChanges();
        },
        error: (error: any) => {
          console.error("Error loading group name:", error);
          this.errorMessage = "Error loading group name";
          this.visibleError = true;
          this.cdr.detectChanges();
        },
      });
  }

  filterRecords(resetPage: boolean = true): void {
    if (!this.searchText) {
      this.filteredRecords = [...this.records];
    } else {
      const search = this.searchText.toLowerCase();
      this.filteredRecords = this.records.filter((record) => {
        return (
          record.groupName.toLowerCase().includes(search) ||
          record.titleRecord.toLowerCase().includes(search) ||
          (record.yearOfPublication
            ? record.yearOfPublication.toString().includes(search)
            : false)
        );
      });
    }

    if (resetPage) {
      this.currentPage = 1;
    }

    this.updatePaginatedRecords();
    this.cdr.markForCheck();
  }

  updatePaginatedRecords(): void {
    this.totalPages = Math.ceil(
      this.filteredRecords.length / this.itemsPerPage
    );
    if (this.totalPages === 0 && this.filteredRecords.length > 0) {
      this.totalPages = 1;
    }
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedRecords = this.filteredRecords.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedRecords();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedRecords();
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedRecords();
    }
  }

  onSearchChange(): void {
    this.filterRecords();
  }

  showImage(record: IRecord): void {
    if (this.visiblePhoto && this.record === record) {
      this.visiblePhoto = false;
    } else {
      this.record = record;
      this.photo = record.ImageUrl!;
      this.visiblePhoto = true;
    }
  }

  addToCart(record: IRecord): void {
    if (this.isAddingToCart || !record.stock || record.stock <= 0) {
      return;
    }

    this.isAddingToCart = true;
    this.errorMessage = "";
    this.visibleError = false;

    this.cartService
      .addToCart(record)
      .pipe(finalize(() => (this.isAddingToCart = false)))
      .subscribe({
        next: (updatedRecord) => {},
        error: (error: any) => {
          this.errorMessage = error.message || "Error adding to cart";
          this.visibleError = true;
          console.error("Error adding:", error);
        },
      });
  }

  removeFromCart(record: IRecord): void {
    if (!record.amount || this.isAddingToCart) return;
    this.isAddingToCart = true;
    const prevAmount = record.amount;
    record.amount = Math.max(0, prevAmount - 1);
    if (record.amount === 0) {
      record.inCart = false;
    }

    this.cartService
      .removeFromCart(record)
      .pipe(
        finalize(() => {
          this.isAddingToCart = false;
        }),
        catchError((error) => {
          // Revert local changes
          record.amount = prevAmount;
          return throwError(error);
        })
      )
      .subscribe({
        next: () => {
          // Update cart status
          if (this.userEmail) {
            this.cartService.syncCartWithBackend(this.userEmail);
          }
        },
        error: (error: any) => {
          console.error("Error deleting item from cart:", error);
          this.errorMessage = "Error deleting item from cart";
          this.visibleError = true;
        },
      });
  }

  private initializeList(): void {
    // Configure custom events for list items
    const recordItems = document.querySelectorAll(".record-item");
    recordItems.forEach((item) => {
      item.addEventListener("mouseenter", () => {
        item.classList.add("hovered");
      });
      item.addEventListener("mouseleave", () => {
        item.classList.remove("hovered");
      });
    });
  }

  private setupIntersectionObserver(): void {
    const options = {
      root: null,
      rootMargin: "0px",
      threshold: 0.1,
    };

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target.classList.contains("record-item")) {
          // Perform actions when a .record-item changes size or visibility
          this.updateListVisuals();
        }
      }
    });

    // Observe the last element of the list
    const lastItem = document.querySelector(".record-item:last-child");
    if (lastItem) {
      this.resizeObserver.observe(lastItem);
    }
  }

  private updateListVisuals(): void {
    // Update styles based on the state
    const recordItems = document.querySelectorAll(".record-item");
    recordItems.forEach((item, index) => {
      // Example: Apply styles based on position or state
      if (index % 2 === 0) {
        item.classList.add("even");
        item.classList.remove("odd");
      } else {
        item.classList.add("odd");
        item.classList.remove("even");
      }

      // Update styles based on stock
      const stockBadge = item.querySelector(".stock-badge");
      if (stockBadge) {
        const stockText = stockBadge.textContent || "";
        const stockValue = parseInt(stockText, 10) || 0;

        if (stockValue <= 0) {
          stockBadge.classList.add("out-of-stock");
          stockBadge.classList.remove("low-stock", "in-stock");
        } else if (stockValue < 5) {
          stockBadge.classList.add("low-stock");
          stockBadge.classList.remove("out-of-stock", "in-stock");
        } else {
          stockBadge.classList.add("in-stock");
          stockBadge.classList.remove("out-of-stock", "low-stock");
        }
      }
    });
  }
}

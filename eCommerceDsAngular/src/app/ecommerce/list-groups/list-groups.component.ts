import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  afterNextRender,
  inject,
  DestroyRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule, NgForm } from "@angular/forms";
import { Router } from "@angular/router";

// PrimeNG
import { ConfirmationService, MessageService } from "primeng/api";
import { CardModule } from "primeng/card";
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";
import { DialogModule } from "primeng/dialog";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { FileUploadModule } from "primeng/fileupload";
import { TooltipModule } from "primeng/tooltip";
import { MessageModule } from "primeng/message";
import { DropdownModule } from "primeng/dropdown";
import { TableModule } from "primeng/table";

// Components
import { NavbarComponent } from "../../shared/navbar/navbar.component";
import { FooterComponent } from "../../shared/footer/footer.component";

// Services & Interfaces
import { IGroup } from "../ecommerce.interface";
import { GroupsService } from "../services/groups.service";
import { GenresService } from "../services/genres.service";

@Component({
  selector: "app-listgroups",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    DialogModule,
    ConfirmDialogModule,
    FileUploadModule,
    TooltipModule,
    MessageModule,
    DropdownModule,
    TableModule,
    FooterComponent,
  ],
  templateUrl: "./list-groups.component.html",
  providers: [ConfirmationService, MessageService],
})
export class ListgroupsComponent implements OnInit {
  @ViewChild(NavbarComponent, { static: false }) navbar!: NavbarComponent;
  @ViewChild("form") form!: NgForm;
  @ViewChild("fileInput") fileInput!: ElementRef;
  visibleError = false;
  errorMessage = "";
  groups: IGroup[] = [];
  filteredGroups: IGroup[] = [];
  visibleConfirm = false;
  visiblePhoto = false;
  photo = "";
  searchText: string = "";

  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 6;
  totalPages: number = 0;

  group: IGroup = {
    idGroup: 0,
    nameGroup: "",
    imageGroup: null,
    photo: null,
    musicGenreId: 0,
    nameMusicGenre: "",
    musicGenre: "",
  };

  genres: any[] = [];
  records: any[] = [];

  @ViewChild("groupsContainer") groupsContainer!: ElementRef<HTMLDivElement>;
  private resizeObserver!: ResizeObserver;
  // Services injected using inject()
  private destroyRef = inject(DestroyRef);
  private groupsService = inject(GroupsService);
  private genresService = inject(GenresService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    // Runs once after initial rendering
    afterNextRender(() => {
      // Unused for now, keeping as placeholder if needed later for premium animations
    });
  }

  ngOnInit(): void {
    this.getGroups();
    this.getGenres();
  }

  getGroups() {
    this.groupsService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.visibleError = false;
          // GroupsService already extracts the array, or we extract it here if it's still wrapped
          const groupsData = (data as any).data || data;
          this.groups =
            groupsData.$values || (Array.isArray(groupsData) ? groupsData : []);
          this.filterGroups();
          this.updatePagination();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.visibleError = true;
          this.controlError(err);
        },
      });
  }

  getGenres() {
    this.genresService
      .getGenres()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.genres = Array.isArray(response) ? response : [];
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.visibleError = true;
          this.controlError(err);
        },
      });
  }

  controlError(err: any) {
    if (err.error && typeof err.error === "object" && err.error.message) {
      this.errorMessage = err.error.message;
    } else if (typeof err.error === "string") {
      this.errorMessage = err.error;
    } else {
      this.errorMessage = "An unexpected error has occurred";
    }
  }

  filterGroups() {
    if (!Array.isArray(this.groups)) {
      this.groups = [];
    }
    this.filteredGroups = this.groups.filter((group) =>
      group.nameGroup.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  onSearchChange() {
    this.filterGroups();
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredGroups.length / this.itemsPerPage);
  }

  get paginatedGroups(): IGroup[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredGroups.slice(startIndex, endIndex);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  showImage(group: IGroup) {
    if (this.visiblePhoto && this.group === group) {
      this.visiblePhoto = false;
    } else {
      this.group = group;
      this.photo = group.imageGroup!;
      this.visiblePhoto = true;
    }
  }

  loadRecords(idGroup: string): void {
    this.router.navigate(["/listrecords", idGroup]);
  }

  ngOnDestroy(): void {
    // Clean up the ResizeObserver when the component is destroyed
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }
}

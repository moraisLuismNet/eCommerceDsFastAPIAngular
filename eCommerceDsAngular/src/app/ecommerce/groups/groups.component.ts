import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  afterNextRender,
  OnDestroy,
  inject,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, NgForm } from "@angular/forms";
import { Subject } from "rxjs";

// PrimeNG
import { ConfirmationService, MessageService } from "primeng/api";
import { TableModule } from "primeng/table";
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";
import { InputNumberModule } from "primeng/inputnumber";
import { DialogModule } from "primeng/dialog";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { TooltipModule } from "primeng/tooltip";
import { MessageModule } from "primeng/message";
import { DropdownModule } from "primeng/dropdown";

// Services & Interfaces
import { IGroup } from "../ecommerce.interface";
import { GroupsService } from "../services/groups.service";
import { GenresService } from "../services/genres.service";

@Component({
  selector: "app-groups",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    DialogModule,
    ConfirmDialogModule,
    TooltipModule,
    MessageModule,
    DropdownModule,
  ],
  templateUrl: "./groups.component.html",
  providers: [ConfirmationService, MessageService],
})
export class GroupsComponent implements OnInit, OnDestroy {
  @ViewChild("form") form!: NgForm;
  visibleError = false;
  errorMessage = "";
  groups: IGroup[] = [];
  filteredGroups: IGroup[] = [];
  visibleConfirm = false;
  visiblePhoto = false;
  photo = "";
  searchText: string = "";

  group: IGroup = {
    idGroup: 0,
    nameGroup: "",
    imageGroup: null,
    musicGenreId: null,
    nameMusicGenre: "",
    musicGenre: "",
  };

  genres: any[] = [];
  @ViewChild("groupsTable") groupsTable!: ElementRef<HTMLTableElement>;
  private resizeObserver!: ResizeObserver;
  private destroy$ = new Subject<void>();

  // Services injected using inject()
  private groupsService = inject(GroupsService);
  private genresService = inject(GenresService);
  private confirmationService = inject(ConfirmationService);
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    // Runs once after initial rendering
    afterNextRender(() => {
      this.setupTableResizeObserver();
    });
  }

  ngOnInit(): void {
    this.getGroups();
    this.getGenres();
  }

  getGroups() {
    this.groupsService.getAll().subscribe({
      next: (data: any) => {
        // Directly assign the response array (without using .$values)
        this.groups = Array.isArray(data) ? data : [];
        this.filteredGroups = [...this.groups];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error fetching groups:", err);
        this.visibleError = true;
        this.errorMessage = "Failed to load groups. Please try again.";
        this.cdr.detectChanges();
      },
    });
  }

  getGenres() {
    this.genresService.getGenres().subscribe({
      next: (data: any) => {
        // GenresService already uses ApiResponseUtils to extract the array
        this.genres = Array.isArray(data) ? data : [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error fetching genres:", err);
        this.visibleError = true;
        this.controlError(err);
        this.cdr.detectChanges();
      },
    });
  }

  filterGroups() {
    this.filteredGroups = this.groups.filter((group) =>
      group.nameGroup.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  private setupTableResizeObserver(): void {
    if (!this.groupsTable) return;

    this.resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        this.adjustTableColumns();
      });
    });

    this.resizeObserver.observe(this.groupsTable.nativeElement);
  }

  private adjustTableColumns(): void {
    if (!this.groupsTable) return;

    const table = this.groupsTable.nativeElement;
    const containerWidth = table.offsetWidth;
    const headers = table.querySelectorAll("th");

    // Adjust column widths based on container width
    if (containerWidth < 768) {
      // Mobile view
      headers.forEach((header, index) => {
        if (index > 1) {
          header.style.display = "none";
        } else {
          header.style.display = "table-cell";
          header.style.width = index === 0 ? "60%" : "40%";
        }
      });
    } else {
      // Desktop view
      headers.forEach((header) => {
        header.style.display = "table-cell";
        header.style.width = ""; // Restore default width
      });
    }
  }

  save() {
    if (this.group.idGroup === 0) {
      this.groupsService.add(this.group).subscribe({
        next: (data) => {
          this.visibleError = false;
          this.form.reset();
          this.getGroups();
        },
        error: (err) => {
          console.log(err);
          this.visibleError = true;
          this.controlError(err);
        },
      });
    } else {
      this.groupsService.update(this.group).subscribe({
        next: (data) => {
          this.visibleError = false;
          this.cancelEdition();
          this.form.reset();
          this.getGroups();
        },
        error: (err) => {
          this.visibleError = true;
          this.controlError(err);
        },
      });
    }
  }

  edit(group: IGroup) {
    this.group = { ...group };
  }

  extractNameImage(url: string): string {
    return url.split("/").pop() || "";
  }

  cancelEdition() {
    this.group = {
      idGroup: 0,
      nameGroup: "",
      imageGroup: null,
      musicGenreId: null,
      nameMusicGenre: "",
      musicGenre: "",
    };
  }

  confirmDelete(group: IGroup) {
    this.confirmationService.confirm({
      message: `Delete the group ${group.nameGroup}?`,
      header: "Are you sure?",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Yes",
      acceptButtonStyleClass: "p-button-danger",
      accept: () => this.deleteGroup(group.idGroup!),
    });
  }

  deleteGroup(id: number) {
    this.groupsService.delete(id).subscribe({
      next: (data) => {
        this.visibleError = false;
        this.form.reset({
          nameMusicGenre: "",
        });
        this.getGroups();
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

  showImage(group: IGroup) {
    if (this.visiblePhoto && this.group === group) {
      this.visiblePhoto = false;
    } else {
      this.group = group;
      this.photo = group.imageGroup!;
      this.visiblePhoto = true;
    }
  }

  ngOnDestroy(): void {
    // Clear the resize observer
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }

    this.destroy$.next();
    this.destroy$.complete();
  }
}

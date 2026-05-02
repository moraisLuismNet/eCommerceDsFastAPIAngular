import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  inject,
  DestroyRef,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule, NgForm } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { MessageService } from "primeng/api";
import {
  ILogin,
  ILoginResponse,
  IUserSession,
} from "src/app/interfaces/login.interface";
import { AppService } from "src/app/services/app.service";
import { AuthGuard } from "src/app/guards/auth-guard.service";
import { UserService } from "src/app/services/user.service";
import { jwtDecode } from "jwt-decode";
import { InputTextModule } from "primeng/inputtext";
import { ButtonModule } from "primeng/button";
import { PasswordModule } from "primeng/password";
import { ToastModule } from "primeng/toast";
import { MessagesModule } from "primeng/messages";


@Component({
  selector: "app-login",
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    InputTextModule,
    ButtonModule,
    PasswordModule,
    ToastModule,
    MessagesModule,
  ],
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.css"],
  providers: [MessageService],
})
export class LoginComponent implements OnInit {
  @ViewChild("emailInput") emailInput!: ElementRef<HTMLInputElement>;
  @ViewChild("fLogin") loginForm!: NgForm;

  infoLogin: ILogin = {
    email: "",
    password: "",
    role: "",
  };

  // Services injected using inject()
  private router = inject(Router);
  private appService = inject(AppService);
  private messageService = inject(MessageService);
  private authGuard = inject(AuthGuard);
  private userService = inject(UserService);
  private destroyRef = inject(DestroyRef);

  constructor() {}

  ngOnInit() {
    this.userService.setEmail(this.infoLogin.email);
    if (this.authGuard.isLoggedIn()) {
      this.router.navigateByUrl("/ecommerce/listgroups");
    }
  }

  ngAfterViewInit() {
    if (this.emailInput) {
      this.emailInput.nativeElement.focus();
    }
  }

  login() {
    this.appService
      .login(this.infoLogin)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: ILoginResponse) => {
          const data = response;
          const decodedToken: any = jwtDecode(data.access_token);
          const role = data.user.Role;

          const userSession: IUserSession = {
            email: data.user.Email,
            token: data.access_token,
            role,
          };
          sessionStorage.setItem("user", JSON.stringify(userSession));

          this.userService.setEmail(data.user.Email);
          this.userService.setRole(role);
          this.userService.redirectBasedOnRole();
        },
        error: (err) => {
          this.messageService.add({
            severity: "error",
            summary: "Error",
            detail: "Wrong credentials",
          });
        },
      });
  }
}

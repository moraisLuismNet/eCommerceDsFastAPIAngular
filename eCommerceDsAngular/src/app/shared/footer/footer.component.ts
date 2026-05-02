import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-footer",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <footer
      class="bg-gray-900 text-white pt-6 pb-4"
      style="background-color: #111827;"
    >
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div class="row g-4 mb-4">
          <div class="col-12 col-md-6">
            <a
              routerLink="/"
              class="d-flex align-items-center mb-2 text-decoration-none"
            >
              <img
                src="https://imgur.com/znohU0E.png"
                alt="eCommerceDs Logo"
                class="h-10 w-auto brightness-200"
                style="height: 40px;"
              />
              <span
                class="ms-2 fs-2 fw-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-white"
              >
                eCommerceDs
              </span>
            </a>
            <p class="small text-secondary max-w-sm">
              The best selection of music groups and records for true
              audiophiles.
            </p>
          </div>

          <div class="col-12 col-md-3">
            <h3 class="fs-6 fw-semibold mb-2 text-white">Contact Us</h3>
            <ul class="list-unstyled space-y-2 text-secondary small">
              <li>info@ecommerceds.com</li>
              <li>+1 (555) 123-4567</li>
            </ul>
          </div>
        </div>

        <div
          class="pt-4 border-top border-secondary opacity-50 d-flex flex-column md:flex-row justify-content-between align-items-center small text-secondary"
        >
          <p class="mb-0">
            © {{ currentYear }} eCommerceDs. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .hover-text-white:hover {
        color: white !important;
      }
      .transition-colors {
        transition: color 0.2s ease-in-out;
      }
    `,
  ],
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from './components/sidebar';
import { ApiService } from './services/api.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  currentUrl = '';
  isMobileMenuOpen = false;

  constructor(
    private apiService: ApiService, 
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // Monitor route changes to decide whether to render the sidebar
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.currentUrl = event.urlAfterRedirects || event.url || '';
      this.isMobileMenuOpen = false; // Close mobile menu on navigation
      this.checkAuthentication();
      this.cdr.detectChanges();
    });
  }

  ngOnInit() {
    this.currentUrl = this.router.url;
    this.checkAuthentication();
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    this.cdr.detectChanges();
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
    this.cdr.detectChanges();
  }

  checkAuthentication() {
    const isAuth = this.apiService.isAuthenticated();
    const isLoginPage = this.currentUrl.includes('/login');

    if (!isAuth && !isLoginPage) {
      this.router.navigate(['/login']);
    }
  }

  showSidebar(): boolean {
    const isAuth = this.apiService.isAuthenticated();
    const isLoginPage = this.currentUrl.includes('/login');
    return isAuth && !isLoginPage;
  }
}

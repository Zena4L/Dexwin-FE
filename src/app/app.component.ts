import { Component, HostListener } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  standalone: true,
})
export class AppComponent {
  showMobileNav = false;
  showHamburger = false;

  @HostListener('window:resize', [])
  onResize() {
    this.adjustNavbar();
  }

  ngOnInit() {
    this.adjustNavbar();
  }

  adjustNavbar() {
    const screenWidth = window.innerWidth;
    this.showHamburger = screenWidth < 541;
    if (screenWidth >= 541) {
      this.showMobileNav = false;
    }
  }

  toggleMobileNav() {
    this.showMobileNav = !this.showMobileNav;
  }
}

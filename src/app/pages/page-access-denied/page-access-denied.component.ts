import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-page-access-denied',
  templateUrl: './page-access-denied.component.html',
  styleUrl: './page-access-denied.component.scss'
})
export class PageAccessDeniedComponent {

  constructor(private router: Router) {}

  navigateToDashboard() {
    this.router.navigate(['/home/DashBoards']);
  }
}

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { UserDataService } from '../services/user-data.service';
import { ThemeService } from '../theme.service';

@Component({
  selector: 'app-paginator',
  templateUrl: './paginator.component.html',
  styleUrls: ['./paginator.component.scss']
})
export class PaginatorComponent implements OnInit {
  @Input() page: number = 0; // Current page index
  @Input() rows: number = 50; // Records per page
  currentTheme : any;
  @Input() totalRecords: number = 0; // Total records
  @Output() pageChange = new EventEmitter<number>(); // EventEmitter to notify page changes
  @Output() pageRangeChange = new EventEmitter<{ start: number; end: number }>()
  constructor(private router: Router,private userdata:UserDataService,private themeService : ThemeService) {}
  isQuickShipPage: boolean = false;
  userDetails : any;
  ngOnInit(): void {
    this.themeService.currentTheme$.subscribe((theme) => {
      this.currentTheme = theme;
      document.body.classList.toggle('dark-theme', theme === 'dark');
      document.body.classList.toggle('light-theme', theme === 'light');
    });
    // Check if the current URL is '/home/quickShip'
    this.isQuickShipPage = this.router.url === '/home/quickShip';
    this.userDetails = this.userdata.getDecryptedCookie('details');
    console.log(this.userDetails);
  }
  // Calculate total number of pages
  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.rows);
  }

  // Navigate to the first page
  onFirst() {
    if (this.page !== 0) {
      this.page = 0;
      this.emitPageChange();
      this.emitPageRangeChange();
    }
  }

  // Navigate to the previous page
  onPrevious() {
    if (this.page > 0) {
      this.page--;
      this.emitPageChange();
      this.emitPageRangeChange();
    }
  }

  // Navigate to the next page
  onNext() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.emitPageChange();
      this.emitPageRangeChange();
    }
  }

  // Navigate to the last page
  onLast() {
    if (this.page !== this.totalPages - 1) {
      this.page = this.totalPages - 1;
      this.emitPageChange();
      this.emitPageRangeChange();
    }
  }

  // Emit page change event with the page number
  private emitPageChange() {
    this.pageChange.emit(this.page);
    // this.emitPageRangeChange();
  }

  private emitPageRangeChange() {
    const start = this.page * this.rows + 1;
    const end = Math.min(this.totalRecords, (this.page + 1) * this.rows);
    this.pageRangeChange.emit({ start, end });
  }
  // Display range of the current page
  get currentPageRange(): string {
    const start = this.page * this.rows + 1;
    const end = Math.min(this.totalRecords, (this.page + 1) * this.rows);
    return `${start}-${end} of ${this.totalRecords}`;
  }
}

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.css'],
})
export class PaginationComponent {
  @Input() totalPages: number = 1;
  @Input() pageNumber: number = 0;
  @Input() pageSize: number = 10;
  @Input() totalElements: number = 0;
  @Input() first: boolean = true;
  @Input() last: boolean = true;

  @Output() pageChange = new EventEmitter<number>();

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages && page !== this.pageNumber) {
      this.pageChange.emit(page);
    }
  }

  previousPage(): void {
    if (!this.first) {
      this.goToPage(this.pageNumber - 1);
    }
  }

  nextPage(): void {
    if (!this.last) {
      this.goToPage(this.pageNumber + 1);
    }
  }
}

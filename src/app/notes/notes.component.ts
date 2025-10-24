import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PaginationComponent } from '../pagination/pagination.component';
import { AuthService } from '../services/auth.service';
import { catchError, throwError } from 'rxjs';
import { Note } from './notes-model';
import { ApiResponse } from './notes-model';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent],
  templateUrl: './notes.component.html',
  styleUrls: ['./notes.component.css'],
})
export class NotesComponent implements OnInit {
  notes: Note[] = [];
  paginationData: ApiResponse = {
    content: [],
    pageable: {
      pageNumber: 0,
      pageSize: 10,
      sort: { empty: false, sorted: true, unsorted: false },
      offset: 0,
      paged: true,
      unpaged: false,
    },
    last: true,
    totalElements: 0,
    totalPages: 1,
    size: 10,
    number: 0,
    sort: { empty: false, sorted: true, unsorted: false },
    numberOfElements: 0,
    first: true,
    empty: true,
  };
  isLoading = false;
  errorMessage: string | null = null;
  search: string = '';
  filterTags: string[] = [];
  availableTags: string[] = ['Tech', 'Politics', 'Gaming'];

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { message: 'Please log in to view notes.' },
      });
      return;
    }
    this.fetchNotes(0);
  }

  fetchNotes(
    page: number,
    search: string = this.search,
    filterTags: string[] = this.filterTags
  ): void {
    this.isLoading = true;
    this.errorMessage = null;
    let apiUrl = `http://localhost:3008/api/v1/notes?page=${page}&size=${this.paginationData.pageable.pageSize}`;
    if (search) apiUrl += `&search=${encodeURIComponent(search)}`;
    if (filterTags.length)
      apiUrl += `&filterTags=${filterTags.map(encodeURIComponent).join(',')}`;
    this.http
      .get<ApiResponse>(apiUrl)
      .pipe(
        catchError((error) => {
          this.isLoading = false;
          if (error.status === 401 || error.status === 403) {
            this.authService.logout();
            this.router.navigate(['/login'], {
              queryParams: {
                message:
                  error.error?.message ||
                  'Session expired or access denied. Please log in again.',
              },
            });
          } else {
            this.errorMessage =
              error.error?.message ||
              'Failed to load notes. Please try again later.';
          }
          return throwError(() => error);
        })
      )
      .subscribe({
        next: (response) => {
          this.notes = response.content;
          this.paginationData = response;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }

  onPageChange(page: number): void {
    this.fetchNotes(page);
  }

  onSearch(): void {
    this.paginationData.pageable.pageNumber = 0;
    this.fetchNotes(0);
  }

  toggleTag(tag: string): void {
    if (this.filterTags.includes(tag)) {
      this.filterTags = this.filterTags.filter((t) => t !== tag);
    } else {
      this.filterTags = [...this.filterTags, tag];
    }
    this.paginationData.pageable.pageNumber = 0;
    this.fetchNotes(0);
  }

  deleteNote(id: string): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.http
      .delete(`http://localhost:3008/api/v1/notes/${id}`)
      .pipe(
        catchError((error) => {
          this.isLoading = false;
          if (error.status === 401 || error.status === 403) {
            this.authService.logout();
            this.router.navigate(['/login'], {
              queryParams: {
                message:
                  error.error?.message ||
                  'Session expired or access denied. Please log in again.',
              },
            });
          } else {
            this.errorMessage =
              error.error?.message ||
              'Failed to delete note. Please try again.';
          }
          return throwError(() => error);
        })
      )
      .subscribe({
        next: () => {
          this.fetchNotes(this.paginationData.pageable.pageNumber);
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }

  restoreNote(id: string): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.http
      .post(`http://localhost:3008/api/v1/notes/${id}/restore`, {})
      .pipe(
        catchError((error) => {
          this.isLoading = false;
          if (error.status === 401 || error.status === 403) {
            this.authService.logout();
            this.router.navigate(['/login'], {
              queryParams: {
                message:
                  error.error?.message ||
                  'Session expired or access denied. Please log in again.',
              },
            });
          } else {
            this.errorMessage =
              error.error?.message ||
              'Failed to restore note. Please try again.';
          }
          return throwError(() => error);
        })
      )
      .subscribe({
        next: () => {
          this.fetchNotes(this.paginationData.pageable.pageNumber);
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }
  createNote(): void {
    this.router.navigate(['/notes/create']);
  }

  editNote(id: string): void {
    this.router.navigate([`/notes/${id}/edit`]);
  }
}

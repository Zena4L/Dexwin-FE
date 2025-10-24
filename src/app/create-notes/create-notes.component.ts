import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { catchError, throwError } from 'rxjs';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';

@Component({
  selector: 'app-create-notes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-notes.component.html',
  styleUrl: './create-notes.component.css',
})
export class CreateNotesComponent implements OnInit, OnDestroy, AfterViewInit {
  note: { title: string; content: any; tags: string[] } = {
    title: '',
    content: { type: 'doc', content: [] },
    tags: [],
  };
  tagInput: string = '';
  editor: Editor | null = null;
  isLoading = false;
  errorMessage: string | null = null;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { message: 'Please log in to create notes.' },
      });
      return;
    }
  }

  ngAfterViewInit(): void {
    // Initialize editor after view is rendered
    setTimeout(() => {
      const element = document.querySelector('.tiptap-editor');
      if (element) {
        this.editor = new Editor({
          element: element as HTMLElement,
          extensions: [StarterKit],
          content: this.note.content,
          onUpdate: ({ editor }) => {
            this.note.content = editor.getJSON();
          },
        });
        this.setDefaultContent();
      } else {
        console.error('Tiptap editor element not found');
      }
    }, 0);
  }

  ngOnDestroy(): void {
    if (this.editor) {
      this.editor.destroy();
    }
  }

  onSubmit(): void {
    if (!this.note.title.trim()) {
      this.errorMessage = 'Title is required.';
      return;
    }
    if (!this.note.content || !this.note.content.content?.length) {
      this.errorMessage = 'Content is required.';
      return;
    }
    this.isLoading = true;
    this.errorMessage = null;
    this.http
      .post('http://localhost:3008/api/v1/notes', {
        title: this.note.title.trim(),
        content: this.note.content,
        tags: this.note.tags.filter((tag) => tag.trim()),
      })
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
              'Failed to create note. Please try again.';
          }
          return throwError(() => error);
        })
      )
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.router.navigate(['/notes']);
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }

  setDefaultContent(): void {
    if (this.editor && !this.editor.isDestroyed) {
      this.editor.commands.setContent({
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Start typing your note here...' }],
          },
        ],
      });
    }
  }

  updateTags(): void {
    this.note.tags = this.tagInput
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag);
  }

  // Toolbar methods for Tiptap
  toggleBold(): void {
    if (this.editor && !this.editor.isDestroyed) {
      this.editor.chain().focus().toggleBold().run();
    }
  }

  toggleItalic(): void {
    if (this.editor && !this.editor.isDestroyed) {
      this.editor.chain().focus().toggleItalic().run();
    }
  }

  toggleBulletList(): void {
    if (this.editor && !this.editor.isDestroyed) {
      this.editor.chain().focus().toggleBulletList().run();
    }
  }

  toggleCodeBlock(): void {
    if (this.editor && !this.editor.isDestroyed) {
      this.editor.chain().focus().toggleCodeBlock().run();
    }
  }

  toggleHeading(level: 1 | 2 | 3): void {
    if (this.editor && !this.editor.isDestroyed) {
      this.editor.chain().focus().toggleHeading({ level }).run();
    }
  }

  clearContent(): void {
    if (this.editor && !this.editor.isDestroyed) {
      this.editor.commands.clearContent();
      this.setDefaultContent();
    }
  }
}

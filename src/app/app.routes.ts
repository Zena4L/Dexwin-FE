import { Routes } from '@angular/router';
import { SignupComponent } from './signup/signup.component';
import { LoginComponent } from './login/login.component';
import { NotesComponent } from './notes/notes.component';
import { CreateNotesComponent } from './create-notes/create-notes.component';
export const routes: Routes = [
  {
    path: 'signup',
    component: SignupComponent,
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'notes',
    component: NotesComponent,
  },
  {
    path: 'notes/create',
    component: CreateNotesComponent,
  },

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];

import { Component, OnInit } from '@angular/core';
import { SaucesService } from '../services/sauces.service';
import { catchError, Observable, of, tap } from 'rxjs';
import { Sauce } from '../models/Sauce.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sauce-list',
  standalone: false,
  templateUrl: './sauce-list.component.html',
  styleUrls: ['./sauce-list.component.scss']
})
export class SauceListComponent implements OnInit {

  sauces$: Observable<Sauce[]>;
  loading = true;
  errorMsg: string;

  constructor(private sauce: SaucesService,
              private router: Router) { }

  ngOnInit() {
    this.sauces$ = this.sauce.getSauces().pipe(
      tap(() => {
        this.loading = false;
        this.errorMsg = null;
      }),
      catchError((error: { error?: { error?: string }; message: string }) => {
        this.errorMsg = error.error?.error ?? error.message;
        this.loading = false;
        return of([]);
      })
    );
  }

  onClickSauce(id: string) {
    this.router.navigate(['sauce', id]);
  }

}

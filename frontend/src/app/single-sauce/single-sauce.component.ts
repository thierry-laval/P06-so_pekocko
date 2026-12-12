import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Sauce } from '../models/Sauce.model';
import { SaucesService } from '../services/sauces.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-single-sauce',
  standalone: false,
  templateUrl: './single-sauce.component.html',
  styleUrls: ['./single-sauce.component.scss']
})
export class SingleSauceComponent implements OnInit {

  loading = true;
  sauce: Sauce | null = null;
  userId: string;
  likePending = false;
  liked = false;
  disliked = false;
  errorMessage: string | null = null;

  constructor(private sauces: SaucesService,
              private route: ActivatedRoute,
              private auth: AuthService,
              private router: Router,
              private changeDetector: ChangeDetectorRef) { }

  ngOnInit() {
    this.userId = this.auth.getUserId();
    this.loading = true;
    this.route.params.subscribe(
      (params) => {
        this.loading = true;
        this.errorMessage = null;
        this.sauce = null;
        this.sauces.getSauceById(params.id).then(
          (sauce: Sauce) => {
            this.sauce = sauce;
            this.loading = false;
            this.liked = sauce.usersLiked.includes(this.userId);
            this.disliked = sauce.usersDisliked.includes(this.userId);
            this.changeDetector.markForCheck();
          }
        ).catch((error: { error?: { error?: string }; message?: string }) => {
          this.loading = false;
          this.errorMessage = error.error?.error ?? error.message ?? 'Impossible de charger cette sauce.';
          this.changeDetector.markForCheck();
        });
      }
    );
    this.userId = this.auth.getUserId();
  }

  onLike() {
    if (this.disliked) {
      return 0;
    }
    this.likePending = true;
    this.sauces.likeSauce(this.sauce._id, !this.liked).then(
      (liked: boolean) => {
        this.likePending = false;
        this.liked = liked;
        if (liked) {
          this.sauce.likes++;
        } else {
          this.sauce.likes--;
        }
        this.changeDetector.markForCheck();
      }
    ).catch((error: { error?: { error?: string }; message?: string }) => {
      this.likePending = false;
      this.errorMessage = error.error?.error ?? error.message ?? 'Impossible de modifier le vote.';
      this.changeDetector.markForCheck();
    });
  }

  onDislike() {
    if (this.liked) {
      return 0;
    }
    this.likePending = true;
    this.sauces.dislikeSauce(this.sauce._id, !this.disliked).then(
      (disliked: boolean) => {
        this.likePending = false;
        this.disliked = disliked;
        if (disliked) {
          this.sauce.dislikes++;
        } else {
          this.sauce.dislikes--;
        }
        this.changeDetector.markForCheck();
      }
    ).catch((error: { error?: { error?: string }; message?: string }) => {
      this.likePending = false;
      this.errorMessage = error.error?.error ?? error.message ?? 'Impossible de modifier le vote.';
      this.changeDetector.markForCheck();
    });
  }

  onBack() {
    this.router.navigate(['/sauces']);
  }

  onModify() {
    this.router.navigate(['/modify-sauce', this.sauce._id]);
  }

  onDelete() {
    this.loading = true;
    this.sauces.deleteSauce(this.sauce._id).then(
      (response: { message: string }) => {
        console.log(response.message);
        this.loading = false;
        this.router.navigate(['/sauces']);
      }
    ).catch(
      (error) => {
        this.loading = false;
        this.errorMessage = error.error?.error ?? error.message ?? 'Impossible de supprimer cette sauce.';
        console.error(error);
        this.changeDetector.markForCheck();
      }
    );
  }
}

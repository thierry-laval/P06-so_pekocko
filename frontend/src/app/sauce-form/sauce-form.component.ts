import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SaucesService } from '../services/sauces.service';
import { Sauce } from '../models/Sauce.model';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-sauce-form',
  standalone: false,
  templateUrl: './sauce-form.component.html',
  styleUrls: ['./sauce-form.component.scss']
})
export class SauceFormComponent implements OnInit {

  sauceForm: FormGroup;
  mode: 'new' | 'edit';
  loading = true;
  sauce: Sauce;
  errorMsg: string | null = null;
  imagePreview: string | null = null;

  constructor(private formBuilder: FormBuilder,
              private route: ActivatedRoute,
              private router: Router,
              private sauces: SaucesService,
              private auth: AuthService,
              private changeDetector: ChangeDetectorRef) { }

  ngOnInit() {
    this.loading = true;
    this.route.params.subscribe(
      (params) => {
        this.loading = true;
        this.errorMsg = null;
        if (!params.id) {
          this.mode = 'new';
          this.initEmptyForm();
          this.loading = false;
        } else {
          this.mode = 'edit';
          this.sauces.getSauceById(params.id).then(
            (sauce: Sauce) => {
              this.sauce = sauce;
              this.initModifyForm(sauce);
              this.loading = false;
              this.changeDetector.markForCheck();
            }
          ).catch(
            (error: { error?: { error?: unknown }; message?: string }) => {
              this.loading = false;
              this.errorMsg = this.getErrorMessage(error, 'Impossible de charger cette sauce.');
              this.changeDetector.markForCheck();
            }
          );
        }
      }
    );
  }

  initEmptyForm() {
    this.sauceForm = this.formBuilder.group({
      name: [null, Validators.required],
      manufacturer: [null, Validators.required],
      description: [null, Validators.required],
      image: [null, Validators.required],
      mainPepper: [null, Validators.required],
      heat: [1, Validators.required],
      heatValue: [{value: 1, disabled: true}]
    });
    this.sauceForm.get('heat').valueChanges.subscribe(
      (value) => {
        this.sauceForm.get('heatValue').setValue(value);
      }
    );
  }

  initModifyForm(sauce: Sauce) {
    this.sauceForm = this.formBuilder.group({
      name: [sauce.name, Validators.required],
      manufacturer: [sauce.manufacturer, Validators.required],
      description: [sauce.description, Validators.required],
      image: [sauce.imageUrl, Validators.required],
      mainPepper: [sauce.mainPepper, Validators.required],
      heat: [sauce.heat, Validators.required],
      heatValue: [{value: sauce.heat, disabled: true}]
    });
    this.sauceForm.get('heat').valueChanges.subscribe(
      (value) => {
        this.sauceForm.get('heatValue').setValue(value);
      }
    );
    this.imagePreview = this.sauce.imageUrl;
  }

  onSubmit() {
    if (this.sauceForm.invalid || this.loading) {
      return;
    }

    this.loading = true;
    this.errorMsg = null;
    const newSauce = new Sauce();
    newSauce.name = this.sauceForm.get('name').value;
    newSauce.manufacturer = this.sauceForm.get('manufacturer').value;
    newSauce.description = this.sauceForm.get('description').value;
    newSauce.mainPepper = this.sauceForm.get('mainPepper').value;
    newSauce.heat = this.sauceForm.get('heat').value;
    newSauce.userId = this.auth.getUserId();
    if (this.mode === 'new') {
      this.sauces.createSauce(newSauce, this.sauceForm.get('image').value).then(
        (response: { message: string }) => {
          console.log(response.message);
          this.loading = false;
          this.router.navigate(['/sauces']);
        }
      ).catch(
        (error: { error?: { error?: unknown }; message?: string }) => {
          console.error(error);
          this.loading = false;
          this.errorMsg = this.getErrorMessage(error, 'Impossible de créer cette sauce.');
          this.changeDetector.markForCheck();
        }
      );
    } else if (this.mode === 'edit') {
      this.sauces.modifySauce(this.sauce._id, newSauce, this.sauceForm.get('image').value).then(
        (response: { message: string }) => {
          console.log(response.message);
          this.loading = false;
          this.router.navigate(['/sauces']);
        }
      ).catch(
        (error: { error?: { error?: unknown }; message?: string }) => {
          console.error(error);
          this.loading = false;
          this.errorMsg = this.getErrorMessage(error, 'Impossible de modifier cette sauce.');
          this.changeDetector.markForCheck();
        }
      );
    }
  }

  onFileAdded(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      return;
    }

    this.sauceForm.get('image').setValue(file);
    this.sauceForm.updateValueAndValidity();
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.changeDetector.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  private getErrorMessage(
    error: { error?: { error?: unknown }; message?: string },
    fallback: string
  ): string {
    const apiError = error.error?.error;
    return typeof apiError === 'string' ? apiError : error.message ?? fallback;
  }
}

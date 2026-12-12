import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Sauce } from '../models/Sauce.model';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { API_URL } from './api';

@Injectable({
  providedIn: 'root'
})
export class SaucesService {

  constructor(private http: HttpClient,
              private auth: AuthService) {}

  getSauces(): Observable<Sauce[]> {
    return this.http.get<Sauce[]>(`${API_URL}/sauces`);
  }

  getSauceById(id: string) {
    return new Promise((resolve, reject) => {
      this.http.get(`${API_URL}/sauces/` + id).subscribe(
        (sauce: Sauce) => {
          resolve(sauce);
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  likeSauce(id: string, like: boolean) {
    return new Promise((resolve, reject) => {
      this.http.post(
        `${API_URL}/sauces/` + id + '/like',
        {
          userId: this.auth.getUserId(),
          like: like ? 1 : 0
        })
        .subscribe(
          () => {
            resolve(like);
          },
          (error) => {
            reject(error);
        }
      );
    });
  }

  dislikeSauce(id: string, dislike: boolean) {
    return new Promise((resolve, reject) => {
      this.http.post(
        `${API_URL}/sauces/` + id + '/like',
        {
          userId: this.auth.getUserId(),
          like: dislike ? -1 : 0
        })
        .subscribe(
          () => {
            resolve(dislike);
          },
          (error) => {
            reject(error);
          }
        );
    });
  }

  createSauce(sauce: Sauce, image: File) {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('sauce', JSON.stringify(sauce));
      formData.append('image', image);
      this.http.post(`${API_URL}/sauces`, formData).subscribe(
        (response: { message: string }) => {
          resolve(response);
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  modifySauce(id: string, sauce: Sauce, image: string | File) {
    return new Promise((resolve, reject) => {
      if (typeof image === 'string') {
        this.http.put(`${API_URL}/sauces/` + id, sauce).subscribe(
          (response: { message: string }) => {
            resolve(response);
          },
          (error) => {
            reject(error);
          }
        );
      } else {
        const formData = new FormData();
        formData.append('sauce', JSON.stringify(sauce));
        formData.append('image', image);
        this.http.put(`${API_URL}/sauces/` + id, formData).subscribe(
          (response: { message: string }) => {
            resolve(response);
          },
          (error) => {
            reject(error);
          }
        );
      }
    });
  }

  deleteSauce(id: string) {
    return new Promise((resolve, reject) => {
      this.http.delete(`${API_URL}/sauces/` + id).subscribe(
        (response: { message: string }) => {
          resolve(response);
        },
        (error) => {
          reject(error);
        }
      );
    });
  }
}

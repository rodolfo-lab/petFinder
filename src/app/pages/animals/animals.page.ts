import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonList, IonItem, IonAvatar, IonImg, IonLabel } from '@ionic/angular/standalone';
import { Animal } from 'src/app/models/animal.model';
import { AnimalService } from 'src/app/services/animal';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-animals',
  templateUrl: './animals.page.html',
  styleUrls: ['./animals.page.scss'],
  standalone: true,
  imports: [IonLabel, IonImg, IonAvatar, IonItem, IonList, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, RouterLink]
})
export class AnimalsPage implements OnInit {

  animals: Animal[] = []

  constructor(private animalsService: AnimalService) { }

  async ngOnInit() {
    this.animals = await this.animalsService.getAllAnimals();
  }

  async ionViewWillEnter() {
    this.animals = await this.animalsService.getAllAnimals();
  }

}

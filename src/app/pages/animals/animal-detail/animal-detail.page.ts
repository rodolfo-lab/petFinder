import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonGrid, IonRow, IonCol, IonImg, IonList, IonItem, IonButton } from '@ionic/angular/standalone';
import { Animal } from 'src/app/models/animal.model';
import { LocationComponent } from 'src/app/components/location/location.component';
import { ActivatedRoute, Router } from '@angular/router';
import { AnimalService } from 'src/app/services/animal';

@Component({
  selector: 'app-animal-detail',
  templateUrl: './animal-detail.page.html',
  styleUrls: ['./animal-detail.page.scss'],
  standalone: true,
  imports: [IonButton, IonItem, IonList, IonImg, IonCol, IonRow, IonGrid, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, LocationComponent]
})

export class AnimalDetailPage implements OnInit, AfterViewInit {

  loadedAnimal?: Animal;

  @ViewChild(LocationComponent)
  location!: LocationComponent;

  constructor(private activatedRoute: ActivatedRoute,
              private animalService: AnimalService,
              private cdr: ChangeDetectorRef,
              private router: Router
  ) {}

  ngOnInit(): void {
    this.loadAnimal();
  }

  ionViewWillEnter() {
    this.loadAnimal();
  }

  private loadAnimal(): void {
    this.activatedRoute.paramMap.subscribe(async paramMap => {

      const animalId = paramMap.get('animalId');

      if (!animalId) {
        return;
      }

      const animal = await this.animalService.getAnimal(Number(animalId));

      if (!animal) {
        return;
      }

      this.loadedAnimal = animal;
      this.cdr.detectChanges();
      Promise.resolve().then(() => this.updateMap());
    });
  }

  ngAfterViewInit(): void {
    this.updateMap();
  }

  private async updateMap() {

    if (!this.loadedAnimal) {
      console.log('falha ao atualizar map detalhes');
      return;
    }

    if (!this.location) {
      console.log('Location component ainda não disponível');
      return;
    }

    if (this.loadedAnimal.location) {
      this.location.setLatitude(this.loadedAnimal.location.latitude);
      this.location.setLongitude(this.loadedAnimal.location.longitude);
      await this.location.loadMap();
    }
  }

  async found(){
    if (!this.loadedAnimal) {
      return;
    }

    await this.animalService.animalFound(this.loadedAnimal);

    this.router.navigate(['']);
  }

}
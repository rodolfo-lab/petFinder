import { Component, effect, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonLabel, IonButton, IonList, IonInput, IonCard, IonCardContent } from '@ionic/angular/standalone';
import { AnimalService } from 'src/app/services/animal';
import { Animal } from 'src/app/models/animal.model';
import { CameraComponent } from 'src/app/components/camera/camera.component';
import { LocationComponent } from 'src/app/components/location/location.component';
import { Router} from '@angular/router';

@Component({
  selector: 'app-animal-report',
  templateUrl: './animal-report.page.html',
  styleUrls: ['./animal-report.page.scss'],
  standalone: true,
  imports: [IonList, IonButton, IonLabel, IonItem, IonContent, IonHeader, IonTitle, IonToolbar, IonInput, IonCard, IonCardContent, CommonModule, FormsModule, CameraComponent, LocationComponent]
})

export class AnimalReportPage  {

  animalInform: Animal = {
    id: 0,
    title: '',
    description: '',
    location: {
      latitude: 0,
      longitude: 0,
    },
    image: ''
  }

  validationErrors: string[] = [];

  @ViewChild(CameraComponent)
  camera!: CameraComponent;

  @ViewChild(LocationComponent)
  location!: LocationComponent;

  constructor(private animals: AnimalService,
    private router: Router
  ){

    effect(() => {
      this.getLocationAndImage();
    });
  }

  getLocationAndImage(){
      this.animalInform.image = this.camera?.image();
      this.animalInform.location.latitude = this.location?.getLatitude();
      this.animalInform.location.longitude = this.location?.getLongitude();
  }

  validateForm(): boolean {
    this.validationErrors = [];
    this.getLocationAndImage();

    if (!this.animalInform.title?.trim()) {
      this.validationErrors.push('Título é obrigatório.');
    }

    if (!this.animalInform.description?.trim()) {
      this.validationErrors.push('Descrição é obrigatória.');
    }

    if (!this.animalInform.image) {
      this.validationErrors.push('Foto é obrigatória.');
    }

    if (this.animalInform.location.latitude === 0 && this.animalInform.location.longitude === 0) {
      this.validationErrors.push('Localização não encontrada. Por favor, selecione ou encontre a localização.');
    }

    return this.validationErrors.length === 0;
  }

  async save() {
    if (!this.validateForm()) {
      return;
    }

    const newId = await this.animals.newAnimal(this.animalInform);
    console.log('Animal criado com id:', newId);
    this.goToHome();
  }

  goToHome() {
    this.router.navigate(['']);
  }

}


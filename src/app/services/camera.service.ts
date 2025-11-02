import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Injectable({
  providedIn: 'root'
})
export class CameraService {

  constructor() { }

  /**
   * Prendre une photo depuis la caméra ou la galerie
   */
  async takePicture(source: CameraSource = CameraSource.Prompt): Promise<string | null> {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: source, // Prompt = demande à l'utilisateur (caméra ou galerie)
        width: 500,
        height: 500
      });

      return image.dataUrl || null;
    } catch (error) {
      console.error('Erreur lors de la prise de photo:', error);
      return null;
    }
  }

  /**
   * Prendre une photo depuis la caméra uniquement
   */
  async takePhotoFromCamera(): Promise<string | null> {
    return this.takePicture(CameraSource.Camera);
  }

  /**
   * Sélectionner une photo depuis la galerie
   */
  async selectFromGallery(): Promise<string | null> {
    return this.takePicture(CameraSource.Photos);
  }
}

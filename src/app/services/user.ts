import { Injectable } from '@angular/core';
import { database } from '../../main';
import { ref, get, update } from 'firebase/database';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {

  // 🔹 Récupérer tous les utilisateurs depuis Firebase
  async getAllUsers(): Promise<User[]> {
    const snapshot = await get(ref(database, 'users'));
    if (!snapshot.exists()) return [];
    return Object.entries(snapshot.val()).map(([uid, val]: any) => ({ uid, ...val }));
  }

  // 🔹 Récupérer un utilisateur par email
  async getUserByEmail(email: string): Promise<User | null> {
    const allUsers = await this.getAllUsers();
    return allUsers.find(user => user.email === email) || null;
  }

  // 🔹 Mettre à jour les informations d'un utilisateur
  async updateUser(email: string, updates: Partial<User>): Promise<void> {
    const allUsers = await this.getAllUsers();
    const user = allUsers.find(u => u.email === email);
    
    if (!user || !user.uid) {
      throw new Error('Utilisateur introuvable');
    }

    const userRef = ref(database, `users/${user.uid}`);
    await update(userRef, updates);
  }

  // 🔹 Obtenir les correspondances (matching) pour un utilisateur avec un algorithme amélioré
  getMatches(currentUser: User, allUsers: User[], threshold: number = 0.30): User[] {
    if (!currentUser.favorites || currentUser.favorites.length === 0) return [];

    const currentFavorites = Array.isArray(currentUser.favorites)
      ? currentUser.favorites
      : Object.values(currentUser.favorites);

    return allUsers
      .filter(user => {
        if (user.email === currentUser.email || !user.favorites || user.favorites.length === 0) {
          return false;
        }

        const otherFavorites = Array.isArray(user.favorites)
          ? user.favorites
          : Object.values(user.favorites);

        let commonFavorites = 0;

        currentFavorites.forEach(favCurrent => {
          const favCurrentCategories = (favCurrent as any).genre || [];

          const hasCommon = otherFavorites.some(favOther => {
            const favOtherCategories = (favOther as any).genre || [];
            return favOtherCategories.some((cat: string) => favCurrentCategories.includes(cat));
          });

          if (hasCommon) commonFavorites++;
        });

        const matchRate = (commonFavorites / currentFavorites.length);
        return matchRate >= threshold;
      })
      .sort((a, b) => {
        // Sort by match rate (higher first)
        const aFavorites = Array.isArray(a.favorites) ? a.favorites : Object.values(a.favorites);
        const bFavorites = Array.isArray(b.favorites) ? b.favorites : Object.values(b.favorites);
        
        const aCommon = this.calculateCommonFavorites(currentFavorites, aFavorites);
        const bCommon = this.calculateCommonFavorites(currentFavorites, bFavorites);
        
        const aRate = aCommon / currentFavorites.length;
        const bRate = bCommon / currentFavorites.length;
        
        return bRate - aRate;
      });
  }

  // 🔹 Calculer le nombre de favoris en commun
  private calculateCommonFavorites(currentFavorites: any[], otherFavorites: any[]): number {
    let commonCount = 0;

    currentFavorites.forEach(favCurrent => {
      const favCurrentCategories = (favCurrent as any).genre || [];

      const hasCommon = otherFavorites.some(favOther => {
        const favOtherCategories = (favOther as any).genre || [];
        return favOtherCategories.some((cat: string) => favCurrentCategories.includes(cat));
      });

      if (hasCommon) commonCount++;
    });

    return commonCount;
  }
}

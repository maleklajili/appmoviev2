import { Injectable } from '@angular/core';
import { database } from '../../main';
import { ref, get } from 'firebase/database';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {

  // 🔹 Récupérer tous les utilisateurs depuis Firebase
  async getAllUsers(): Promise<User[]> {
    const snapshot = await get(ref(database, 'users'));
    if (!snapshot.exists()) return [];
    return Object.entries(snapshot.val()).map(([uid, val]: any) => ({ uid, ...val }));
  }

  // 🔹 Obtenir les correspondances (matching) pour un utilisateur
  getMatches(currentUser: User, allUsers: User[], threshold: number = 0.75): User[] {
    if (!currentUser.favorites || currentUser.favorites.length === 0) return [];

    return allUsers.filter(user => {
      if (user.email === currentUser.email || !user.favorites || user.favorites.length === 0) return false;

      const commonFavorites = user.favorites.filter(fav => currentUser.favorites.includes(fav));
      const matchRate = commonFavorites.length / currentUser.favorites.length;

      return matchRate >= threshold;
    });
  }
}

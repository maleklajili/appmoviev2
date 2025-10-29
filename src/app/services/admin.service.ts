import { Injectable } from '@angular/core';
import { database } from '../../main';
import { ref, get, update } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import { User } from '../models/user.model';


@Injectable({ providedIn: 'root' })
export class AdminService {
  auth = getAuth();

  async toggleUserStatus(uid: string, isActive: boolean) {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Non connecté');

    const roleSnap = await get(ref(database, `users/${user.uid}/role`));
    if (roleSnap.val() !== 'admin') throw new Error('Accès refusé');

    // Mettre à jour uniquement le champ active
    await update(ref(database, `users/${uid}`), { active: isActive });
  }

  async getAllUsers(): Promise<User[]> {
    const snapshot = await get(ref(database, 'users'));
    if (!snapshot.exists()) return [];
    return Object.entries(snapshot.val()).map(([uid, val]: any) => ({ uid, ...val }));
  }
}

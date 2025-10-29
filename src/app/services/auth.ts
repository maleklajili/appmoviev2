import { Injectable } from '@angular/core';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { ref, set, get } from 'firebase/database';
import { database } from '../../main';
import { User, UserRegistration } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  auth = getAuth();

  constructor() {
    // Keep localStorage in sync with Firebase auth state
    onAuthStateChanged(this.auth, async (fbUser) => {
      if (fbUser) {
        try {
          const snapshot = await get(ref(database, 'users/' + fbUser.uid));
          if (snapshot.exists()) {
            let userData = snapshot.val();
            if (userData.active === undefined) userData.active = true;
            const current = { uid: fbUser.uid, ...userData };
            localStorage.setItem('currentUser', JSON.stringify(current));
          } else {
            // fallback if DB missing but user exists on Auth (rare)
            if (fbUser.email === 'admin@email.com') {
              const current = {
                uid: fbUser.uid,
                firstName: 'Admin',
                lastName: '',
                age: 0,
                email: fbUser.email,
                photo: '',
                active: true,
                role: 'admin',
                favorites: [],
                playlist: []
              };
              localStorage.setItem('currentUser', JSON.stringify(current));
            }
          }
        } catch (err) {
          console.error('AuthService onAuthStateChanged error', err);
        }
      } else {
        localStorage.removeItem('currentUser');
      }
    });
  }

  async register(userReg: UserRegistration, photoBase64: string) {
    const isAdminEmail = userReg.email === 'admin@email.com';
    const res = await createUserWithEmailAndPassword(
      this.auth,
      userReg.email,
      userReg.password!
    );

    const user: User = {
      firstName: userReg.firstName,
      lastName: userReg.lastName,
      age: userReg.age,
      email: userReg.email,
      photo: photoBase64,
      active: true,
      role: isAdminEmail ? 'admin' : 'user',
      favorites: [],
      playlist: [],
    };

    await set(ref(database, 'users/' + res.user.uid), user);
    await updateProfile(res.user, { displayName: user.firstName });

    const current = { uid: res.user.uid, ...user };
    localStorage.setItem('currentUser', JSON.stringify(current));
    return current;
  }

  async login(email: string, password: string) {
    const res = await signInWithEmailAndPassword(this.auth, email, password);
    const snapshot = await get(ref(database, 'users/' + res.user.uid));
    let userData: any;

    if (snapshot.exists()) {
      userData = snapshot.val();
      if (userData.active === undefined) userData.active = true;
      if (!userData.active) throw new Error('Compte désactivé');
    } else {
      if (email === 'admin@email.com') {
        userData = {
          firstName: 'Admin',
          lastName: '',
          age: 0,
          email,
          photo: '',
          active: true,
          role: 'admin',
          favorites: [],
          playlist: [],
        };
      } else {
        throw new Error('Utilisateur non trouvé');
      }
    }

    const current = { uid: res.user.uid, ...userData };
    localStorage.setItem('currentUser', JSON.stringify(current));
    return current;
  }

  logout() {
    localStorage.removeItem('currentUser');
    return this.auth.signOut();
  }

  getCurrentUser(): (User & { uid: string }) | null {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  // utile si besoin d'une récup asynchrone depuis DB
  async getCurrentUserFromDb() {
    const u = this.getCurrentUser();
    if (!u) return null;
    const snap = await get(ref(database, `users/${u.uid}`));
    if (!snap.exists()) return u;
    return { uid: u.uid, ...snap.val() };
  }
}

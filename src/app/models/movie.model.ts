export interface Movie {
  id?: string;
  title: string;
  description: string;
  imageUrl: string;
  genre?: string[]; // ✅ Un film peut avoir plusieurs genres
  rating?: number;
}

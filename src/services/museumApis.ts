export interface MuseumPainting {
  id: string;
  title: string;
  artist?: string;
  date?: string;
  imageUrl: string;
  source: 'Wikipedia' | 'AI' | 'Google Images' | 'Met Museum' | 'Rijksmuseum';
}

export type ArchiveImage = MuseumPainting;

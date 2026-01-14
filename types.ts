export enum ModuleType {
  TITLES = 'TITLES',
  THUMBNAILS = 'THUMBNAILS',
  DESCRIPTION = 'DESCRIPTION',
  TAGS = 'TAGS',
  FACEBOOK = 'FACEBOOK',
}

export interface ContentModule {
  id: ModuleType;
  title: string;
  buttonText: string;
  description: string;
}

export interface GenerationResult {
  [key: string]: string;
}

export interface LoadingState {
  [key: string]: boolean;
}

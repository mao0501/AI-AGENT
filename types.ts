export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export type ViewMode = 'list' | 'edit' | 'create';

export interface AIState {
  isGenerating: boolean;
  error: string | null;
}

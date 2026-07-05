import type { EmbeddingProvider } from '@hazeljs/rag';

export class LocalLearningEmbeddingProvider implements EmbeddingProvider {
  private readonly vocabulary = [
    'javascript',
    'python',
    'react',
    'machine-learning',
    'data-science',
    'ui-ux-design',
    'nodejs',
    'system-design',
    'communication',
    'clean-code',
    'programming',
    'web-development',
    'backend',
    'frontend',
    'design',
    'soft-skills',
    'course',
    'book',
    'tutorial',
    'video',
    'article',
    'practice',
    'beginner',
    'intermediate',
    'advanced',
    'learning',
    'skill',
    'curriculum',
    'progress',
    'resource',
  ];

  async embed(text: string): Promise<number[]> {
    const normalized = text.toLowerCase();
    return this.vocabulary.map((term) => {
      const matches = normalized.match(new RegExp(`\\b${term}\\b`, 'g'));
      return matches?.length ?? 0;
    });
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((text) => this.embed(text)));
  }

  getDimension(): number {
    return this.vocabulary.length;
  }
}

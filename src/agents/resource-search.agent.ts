import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';
import { LearningKnowledgeBaseService } from '../learning/learning-kb.service';

@Agent({
  name: 'ResourceSearchAgent',
  description: 'Retrieves learning resources from the knowledge base based on skills, difficulty, and format.',
  systemPrompt: 'You are a resource search specialist. Use retrieved context only and cite source ids.',
  enableRAG: true,
  ragTopK: 3,
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class ResourceSearchAgent {
  constructor(private readonly knowledgeBase: LearningKnowledgeBaseService) {}

  @Tool({
    name: 'searchResources',
    description: 'Search resources based on skills, difficulty, format, and topics.',
    parameters: [
      {
        name: 'query',
        type: 'string',
        description: 'The resource search query or learning context',
        required: true,
      },
      {
        name: 'topK',
        type: 'number',
        description: 'Number of resources to retrieve',
        required: false,
        default: 3,
      },
    ],
  })
  async searchResources(input: { query: string; topK?: number }) {
    return this.knowledgeBase.answer(input.query, input.topK ?? 3);
  }
}

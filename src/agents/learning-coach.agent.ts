import { Service } from '@hazeljs/core';
import { Agent, Delegate } from '@hazeljs/agent';

@Agent({
  name: 'LearningCoachAgent',
  description: 'Coordinates learning intake, resource search, curriculum planning, and progress tracking.',
  systemPrompt: 'You are the learning coach orchestrator. Extract constraints, retrieve resources, build curricula, and track progress.',
  maxSteps: 8,
  temperature: 0,
})
@Service()
export class LearningCoachAgent {
  @Delegate({
    agent: 'LearningIntakeAgent',
    description: 'Extract goals, skill level, time availability, and preferences from a user request.',
    inputField: 'input',
  })
  async analyzeLearningRequest(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'ResourceSearchAgent',
    description: 'Retrieve resources based on skills, difficulty, and format.',
    inputField: 'input',
  })
  async getResources(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'CurriculumPlannerAgent',
    description: 'Build a curriculum from the user request.',
    inputField: 'input',
  })
  async buildCurriculum(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'ProgressTrackerAgent',
    description: 'Track progress and provide recommendations.',
    inputField: 'input',
  })
  async trackProgress(input: string): Promise<string> {
    return '';
  }
}

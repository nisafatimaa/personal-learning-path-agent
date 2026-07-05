import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';

@Agent({
  name: 'LearningIntakeAgent',
  description: 'Extracts learning goals, current skill level, time availability, learning style, and preferences.',
  systemPrompt: 'You are a learning intake specialist. Extract the learner profile before any curriculum is created.',
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class LearningIntakeAgent {
  @Tool({
    name: 'extractLearningProfile',
    description: 'Extract structured learning planning information from a user request.',
    parameters: [
      {
        name: 'message',
        type: 'string',
        description: 'The raw user request',
        required: true,
      },
      {
        name: 'userId',
        type: 'string',
        description: 'User id when available',
        required: false,
      },
    ],
  })
  async extractLearningProfile(input: { message: string; userId?: string }) {
    const message = input.message;
    const skill = this.extractSkill(message);
    const currentLevel = this.extractCurrentLevel(message);
    const timeAvailable = this.extractTimeAvailable(message);
    const learningStyle = this.extractLearningStyle(message);
    const goals = this.extractGoals(message);
    const preferredFormat = this.extractPreferredFormat(message);

    return {
      userId: input.userId ?? 'learner-demo',
      skill,
      currentLevel,
      timeAvailable,
      learningStyle,
      goals,
      preferredFormat,
      preferences: {
        selfPaced: this.detectPreference(message, 'self-paced', 'own pace', 'flexible'),
        structured: this.detectPreference(message, 'structured', 'guided', 'instructor-led'),
        handsOn: this.detectPreference(message, 'hands-on', 'practical', 'project-based'),
        theoretical: this.detectPreference(message, 'theoretical', 'concepts', 'theory'),
      },
    };
  }

  private extractSkill(message: string): string | undefined {
    const skills = ['javascript', 'python', 'react', 'machine-learning', 'data-science', 'ui-ux-design', 'nodejs', 'system-design', 'communication', 'clean-code'];
    const lower = message.toLowerCase();
    for (const skill of skills) {
      if (lower.includes(skill)) {
        return skill;
      }
    }
    return undefined;
  }

  private extractCurrentLevel(message: string): string {
    const lower = message.toLowerCase();
    if (lower.includes('beginner') || lower.includes('new') || lower.includes('starting')) return 'beginner';
    if (lower.includes('intermediate') || lower.includes('some experience')) return 'intermediate';
    if (lower.includes('advanced') || lower.includes('experienced')) return 'advanced';
    return 'beginner';
  }

  private extractTimeAvailable(message: string): { hoursPerWeek: number; weeks: number } {
    const hoursMatch = message.match(/(\d+)\s*(?:hours?|hrs?|hour)\b/i);
    const weeksMatch = message.match(/(\d+)\s*(?:weeks?|week)\b/i);
    
    return {
      hoursPerWeek: hoursMatch ? Number(hoursMatch[1]) : 10,
      weeks: weeksMatch ? Number(weeksMatch[1]) : 8,
    };
  }

  private extractLearningStyle(message: string): string {
    const lower = message.toLowerCase();
    if (lower.includes('visual') || lower.includes('video') || lower.includes('watch')) return 'visual';
    if (lower.includes('reading') || lower.includes('text') || lower.includes('book')) return 'reading';
    if (lower.includes('hands-on') || lower.includes('practical') || lower.includes('doing')) return 'kinesthetic';
    if (lower.includes('audio') || lower.includes('listen') || lower.includes('podcast')) return 'auditory';
    return 'mixed';
  }

  private extractGoals(message: string): string[] {
    const goals: string[] = [];
    const lower = message.toLowerCase();

    if (lower.includes('career') || lower.includes('job') || lower.includes('employment')) goals.push('career-advancement');
    if (lower.includes('project') || lower.includes('build') || lower.includes('create')) goals.push('project-based');
    if (lower.includes('certification') || lower.includes('cert') || lower.includes('credential')) goals.push('certification');
    if (lower.includes('interview') || lower.includes('job interview') || lower.includes('prep')) goals.push('interview-prep');
    if (lower.includes('hobby') || lower.includes('interest') || lower.includes('fun')) goals.push('personal-interest');

    return goals.length > 0 ? goals : ['general-learning'];
  }

  private extractPreferredFormat(message: string): string[] {
    const formats: string[] = [];
    const lower = message.toLowerCase();

    if (lower.includes('course') || lower.includes('class')) formats.push('course');
    if (lower.includes('book') || lower.includes('ebook')) formats.push('book');
    if (lower.includes('video') || lower.includes('youtube')) formats.push('video');
    if (lower.includes('tutorial') || lower.includes('guide')) formats.push('tutorial');
    if (lower.includes('article') || lower.includes('blog') || lower.includes('documentation')) formats.push('article');

    return formats.length > 0 ? formats : ['course'];
  }

  private detectPreference(message: string, ...keywords: string[]): boolean {
    const lower = message.toLowerCase();
    return keywords.some((keyword) => lower.includes(keyword));
  }
}

import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';
import type { LearningResource } from '../data/learning-fixtures';
import { resources } from '../data/learning-fixtures';

interface CurriculumWeek {
  week: number;
  focus: string;
  resources: {
    resource: LearningResource;
    estimatedHours: number;
    activities: string[];
  }[];
  milestones: string[];
  estimatedTotalHours: number;
}

@Agent({
  name: 'CurriculumPlannerAgent',
  description: 'Creates structured learning curricula with milestones and progression.',
  systemPrompt: 'You are a curriculum planning specialist. Create structured plans with logical progression, milestones, and achievable goals.',
  maxSteps: 5,
  temperature: 0,
})
@Service()
export class CurriculumPlannerAgent {
  @Tool({
    name: 'createCurriculum',
    description: 'Create a week-by-week curriculum from learning constraints and goals.',
    parameters: [
      {
        name: 'skill',
        type: 'string',
        description: 'Skill to learn',
        required: true,
      },
      {
        name: 'weeks',
        type: 'number',
        description: 'Number of weeks to plan',
        required: true,
      },
      {
        name: 'hoursPerWeek',
        type: 'number',
        description: 'Hours available per week',
        required: true,
      },
      {
        name: 'currentLevel',
        type: 'string',
        description: 'Current skill level (beginner, intermediate, advanced)',
        required: true,
      },
    ],
  })
  async createCurriculum(input: {
    skill: string;
    weeks: number;
    hoursPerWeek: number;
    currentLevel: string;
  }) {
    const weeks = Math.max(1, Math.min(input.weeks, 24));
    const filteredResources = this.filterResources(input.skill, input.currentLevel);

    const curriculum: CurriculumWeek[] = Array.from({ length: weeks }, (_, index) => {
      const week = index + 1;
      const focus = this.getWeekFocus(week, input.skill, input.currentLevel);
      const weekResources = this.selectResourcesForWeek(filteredResources, input.hoursPerWeek, week, input.currentLevel);

      return {
        week,
        focus,
        resources: weekResources.resources,
        milestones: this.generateMilestones(week, weeks, input.skill),
        estimatedTotalHours: weekResources.estimatedTotalHours,
      };
    });

    return {
      skill: input.skill,
      weeks,
      hoursPerWeek: input.hoursPerWeek,
      currentLevel: input.currentLevel,
      curriculum,
      curriculumSummary: this.calculateCurriculumSummary(curriculum),
      learningTips: this.generateLearningTips(input.skill, input.currentLevel),
    };
  }

  private filterResources(skill: string, currentLevel: string): LearningResource[] {
    return resources.filter((resource) => {
      // Filter by skill
      if (resource.skill !== skill && !resource.tags.includes(skill)) return false;

      // Filter by difficulty
      if (currentLevel === 'beginner' && resource.difficulty === 'advanced') return false;
      if (currentLevel === 'intermediate' && resource.difficulty === 'advanced') return false;

      return true;
    });
  }

  private selectResourcesForWeek(
    filteredResources: LearningResource[],
    targetHours: number,
    weekNumber: number,
    currentLevel: string
  ): {
    resources: { resource: LearningResource; estimatedHours: number; activities: string[] }[];
    estimatedTotalHours: number;
  } {
    const numResources = Math.max(1, Math.ceil(targetHours / 10));
    const selectedResources = [];

    for (let i = 0; i < numResources; i++) {
      const resource = filteredResources[(weekNumber + i) % filteredResources.length];
      if (resource) {
        const estimatedHours = Math.min(resource.duration / 60, targetHours / numResources);
        const activities = this.generateActivities(resource, currentLevel);

        selectedResources.push({
          resource,
          estimatedHours,
          activities,
        });
      }
    }

    const estimatedTotalHours = selectedResources.reduce(
      (sum, item) => sum + item.estimatedHours,
      0
    );

    return { resources: selectedResources, estimatedTotalHours };
  }

  private getWeekFocus(week: number, skill: string, currentLevel: string): string {
    const focuses: Record<string, string[]> = {
      javascript: [
        'Variables and Data Types',
        'Functions and Scope',
        'Arrays and Objects',
        'DOM Manipulation',
        'Event Handling',
        'Async Programming',
        'ES6+ Features',
        'Project Practice',
      ],
      python: [
        'Python Basics',
        'Data Structures',
        'Control Flow',
        'Functions',
        'File Operations',
        'Error Handling',
        'OOP Concepts',
        'Project Practice',
      ],
      react: [
        'React Fundamentals',
        'Components and Props',
        'State Management',
        'Hooks Introduction',
        'Routing',
        'API Integration',
        'Testing',
        'Project Practice',
      ],
      'machine-learning': [
        'ML Fundamentals',
        'Data Preprocessing',
        'Supervised Learning',
        'Unsupervised Learning',
        'Model Evaluation',
        'Feature Engineering',
        'Deep Learning Basics',
        'Project Practice',
      ],
    };

    const skillFocuses = focuses[skill] || ['Foundation', 'Core Concepts', 'Advanced Topics', 'Project Practice'];
    return skillFocuses[(week - 1) % skillFocuses.length] || 'General Learning';
  }

  private generateActivities(resource: LearningResource, currentLevel: string): string[] {
    const activities: string[] = [];

    if (resource.type === 'course') {
      activities.push('Watch video lectures');
      activities.push('Complete exercises');
      activities.push('Take notes');
    }

    if (resource.type === 'book') {
      activities.push('Read chapters');
      activities.push('Practice examples');
      activities.push('Summarize key concepts');
    }

    if (resource.type === 'tutorial') {
      activities.push('Follow tutorial steps');
      activities.push('Build example project');
      activities.push('Experiment with variations');
    }

    if (currentLevel === 'beginner') {
      activities.push('Review prerequisite concepts');
    }

    if (currentLevel === 'advanced') {
      activities.push('Apply to real-world scenarios');
      activities.push('Teach concepts to others');
    }

    return activities;
  }

  private generateMilestones(week: number, totalWeeks: number, skill: string): string[] {
    const milestones: string[] = [];

    if (week === 1) {
      milestones.push('Complete setup and environment configuration');
      milestones.push('Understand basic concepts');
    }

    if (week === Math.floor(totalWeeks / 2)) {
      milestones.push('Complete mid-course assessment');
      milestones.push('Build first project');
    }

    if (week === totalWeeks) {
      milestones.push('Complete final project');
      milestones.push('Review all concepts');
      milestones.push('Plan next learning steps');
    }

    if (week % 2 === 0) {
      milestones.push('Complete weekly exercises');
    }

    return milestones;
  }

  private calculateCurriculumSummary(curriculum: CurriculumWeek[]) {
    const totalHours = curriculum.reduce((sum, week) => sum + week.estimatedTotalHours, 0);
    const totalResources = curriculum.reduce((sum, week) => sum + week.resources.length, 0);

    return {
      totalEstimatedHours: totalHours,
      totalResources: totalResources,
      avgHoursPerWeek: Math.round(totalHours / curriculum.length),
      avgResourcesPerWeek: Math.round(totalResources / curriculum.length),
    };
  }

  private generateLearningTips(skill: string, currentLevel: string): string[] {
    const tips: string[] = [
      'Practice consistently rather than cramming',
      'Build projects to apply what you learn',
      'Teach concepts to reinforce understanding',
      'Join communities for support and networking',
      'Take breaks to prevent burnout',
    ];

    if (currentLevel === 'beginner') {
      tips.push('Start with fundamentals before advanced topics');
      tips.push('Don\'t be afraid to ask questions');
    }

    if (skill === 'javascript' || skill === 'python') {
      tips.push('Write code every day, even if just for 15 minutes');
      tips.push('Read other people\'s code to learn best practices');
    }

    if (skill === 'machine-learning' || skill === 'data-science') {
      tips.push('Focus on understanding concepts before using libraries');
      tips.push('Work with real datasets for practical experience');
    }

    return tips;
  }
}

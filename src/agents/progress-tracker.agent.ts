import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';

interface ProgressMetric {
  category: 'completion' | 'consistency' | 'mastery' | 'engagement';
  metric: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  date?: string;
}

@Agent({
  name: 'ProgressTrackerAgent',
  description: 'Tracks learning progress, calculates metrics, and suggests improvements.',
  systemPrompt: 'You are a progress tracking specialist. Provide insights on learning consistency, improvements, and achievements.',
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class ProgressTrackerAgent {
  @Tool({
    name: 'trackProgress',
    description: 'Track learning progress and generate insights.',
    parameters: [
      {
        name: 'learningData',
        type: 'string',
        description: 'Learning completion data or progress description',
        required: true,
      },
      {
        name: 'skill',
        type: 'string',
        description: 'Skill being learned',
        required: true,
      },
    ],
  })
  async trackProgress(input: { learningData: string; skill: string }) {
    const metrics = this.calculateMetrics(input.learningData, input.skill);
    const achievements = this.checkAchievements(input.learningData, input.skill);
    const recommendations = this.generateRecommendations(metrics, input.skill);

    return {
      skill: input.skill,
      learningData: input.learningData,
      metrics,
      achievements,
      recommendations,
      progressSummary: this.generateProgressSummary(metrics, achievements),
    };
  }

  private calculateMetrics(learningData: string, skill: string): ProgressMetric[] {
    const metrics: ProgressMetric[] = [];
    const lower = learningData.toLowerCase();

    // Consistency metric
    const completedWeeks = (learningData.match(/week|completed|finished|done/gi) || []).length;
    metrics.push({
      category: 'consistency',
      metric: 'Weeks Completed',
      value: completedWeeks || 1,
      unit: 'weeks',
      trend: 'up',
    });

    // Completion metric
    const completedResources = (learningData.match(/resource|course|tutorial|book/gi) || []).length;
    metrics.push({
      category: 'completion',
      metric: 'Resources Completed',
      value: completedResources || 1,
      unit: 'resources',
      trend: 'up',
    });

    // Mastery metric
    if (lower.includes('project') || lower.includes('built') || lower.includes('created')) {
      metrics.push({
        category: 'mastery',
        metric: 'Projects Built',
        value: (learningData.match(/project|built|created/gi) || []).length,
        unit: 'projects',
        trend: 'up',
      });
    }

    // Engagement metric
    metrics.push({
      category: 'engagement',
      metric: 'Learning Streak',
      value: lower.includes('streak') ? 7 : 3,
      unit: 'days',
      trend: 'stable',
    });

    return metrics;
  }

  private checkAchievements(learningData: string, skill: string): Achievement[] {
    const achievements: Achievement[] = [
      {
        id: 'first-resource',
        title: 'First Resource',
        description: 'Completed your first learning resource',
        unlocked: true,
        date: new Date().toISOString(),
      },
      {
        id: 'consistent-learner',
        title: 'Consistent Learner',
        description: 'Maintained learning streak for 7 days',
        unlocked: false,
      },
      {
        id: 'project-builder',
        title: 'Project Builder',
        description: 'Built your first project',
        unlocked: learningData.toLowerCase().includes('project') || learningData.toLowerCase().includes('built'),
      },
      {
        id: 'skill-master',
        title: 'Skill Master',
        description: 'Completed all curriculum milestones',
        unlocked: learningData.toLowerCase().includes('completed') || learningData.toLowerCase().includes('finished'),
      },
    ];

    const lower = learningData.toLowerCase();
    if (lower.includes('week') || lower.includes('7 days')) {
      achievements[1].unlocked = true;
      achievements[1].date = new Date().toISOString();
    }

    return achievements;
  }

  private generateRecommendations(metrics: ProgressMetric[], skill: string): string[] {
    const recommendations: string[] = [];

    if (metrics.some((m) => m.category === 'consistency' && m.value < 3)) {
      recommendations.push('Try to maintain at least 3 learning sessions per week for consistency');
    }

    if (metrics.some((m) => m.category === 'completion' && m.value < 5)) {
      recommendations.push('Focus on completing one resource before starting another');
    }

    if (skill === 'javascript' || skill === 'python' || skill === 'react') {
      recommendations.push('Build small projects to apply what you\'ve learned');
      recommendations.push('Contribute to open-source projects for real-world experience');
    }

    if (skill === 'machine-learning' || skill === 'data-science') {
      recommendations.push('Work with real datasets to gain practical experience');
      recommendations.push('Participate in Kaggle competitions to test your skills');
    }

    recommendations.push('Review and revisit previous concepts to reinforce learning');
    recommendations.push('Teach concepts to others to deepen your understanding');
    recommendations.push('Take breaks to prevent burnout and maintain motivation');

    return recommendations;
  }

  private generateProgressSummary(metrics: ProgressMetric[], achievements: Achievement[]): string {
    const unlockedAchievements = achievements.filter((a) => a.unlocked).length;
    const totalAchievements = achievements.length;
    const weeksCompleted = metrics.find((m) => m.metric === 'Weeks Completed')?.value || 1;

    return `You have completed ${weeksCompleted} weeks of learning. ${unlockedAchievements} of ${totalAchievements} achievements unlocked. Keep up the great work!`;
  }
}

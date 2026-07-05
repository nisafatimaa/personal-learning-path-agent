import type {
  LLMChatRequest,
  LLMChatResponse,
  LLMProvider,
  LLMToolCall,
} from '@hazeljs/agent';

export class LearningPlanningLocalLLMProvider implements LLMProvider {
  async chat(request: LLMChatRequest): Promise<LLMChatResponse> {
    const system = request.messages.find((message) => message.role === 'system')?.content ?? '';
    const user = request.messages[request.messages.length - 1]?.content ?? '';
    const transcript = request.messages.map((message) => message.content).join('\n');
    const toolNames = request.tools?.map((tool) => tool.function.name) ?? [];

    if (system.includes('Available workers:')) {
      return this.routeSupervisor(user);
    }

    if (toolNames.includes('extractLearningProfile')) {
      return this.runIntake(user, transcript);
    }

    if (toolNames.includes('searchResources')) {
      return this.runResourceSearch(user, transcript);
    }

    if (toolNames.includes('createCurriculum')) {
      return this.runCurriculumPlanner(user, transcript);
    }

    if (toolNames.includes('trackProgress')) {
      return this.runProgressTracker(user, transcript);
    }

    if (toolNames.includes('analyzeLearningRequest')) {
      return this.runCoach(user, transcript);
    }

    return this.response('I can help create personalized learning paths with resource recommendations and progress tracking.');
  }

  async *streamChat(request: LLMChatRequest): AsyncIterable<{ content?: string; done?: boolean }> {
    const response = await this.chat(request);
    for (const token of response.content.split(/(\s+)/).filter(Boolean)) {
      yield { content: token };
    }
    yield { done: true };
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  getSupportedModels(): string[] {
    return ['local-learning-planner'];
  }

  private routeSupervisor(userMessage: string): LLMChatResponse {
    const task = this.extractOriginalTask(userMessage);
    const completed = userMessage.includes('Work completed so far:');

    if (completed) {
      return this.response(
        JSON.stringify({
          action: 'finish',
          thought: 'The specialist returned enough learning-planning context.',
          response: this.summarizeFromContext(userMessage),
        })
      );
    }

    const route = this.pickRoute(task);
    const workerByRoute: Record<string, string> = {
      intake: 'LearningIntakeAgent',
      search: 'ResourceSearchAgent',
      planner: 'CurriculumPlannerAgent',
      tracker: 'ProgressTrackerAgent',
    };

    return this.response(
      JSON.stringify({
        action: 'delegate',
        worker: workerByRoute[route],
        subtask: task,
        thought: `Route to ${workerByRoute[route]} based on the learning planning request.`,
      })
    );
  }

  private runIntake(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: extractLearningProfile]')) {
      return this.toolCall('extractLearningProfile', {
        message: user,
        userId: this.extractUserId(user) ?? 'learner-demo',
      });
    }

    return this.response('Learning intake complete. The profile includes skills, goals, time availability, and learning style.');
  }

  private runResourceSearch(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: searchResources]')) {
      return this.toolCall('searchResources', {
        query: user,
        topK: 3,
      });
    }

    return this.response('Resource search complete. Use the retrieved resources and cite source ids.');
  }

  private runCurriculumPlanner(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: createCurriculum]')) {
      return this.toolCall('createCurriculum', {
        skill: this.extractSkill(user) ?? 'javascript',
        weeks: this.extractWeeks(user) ?? 8,
        hoursPerWeek: this.extractHoursPerWeek(user) ?? 10,
        currentLevel: this.extractCurrentLevel(user) ?? 'beginner',
      });
    }

    return this.response('Curriculum plan complete. Return the plan, weekly milestones, and highlights from the tool result.');
  }

  private runProgressTracker(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: trackProgress]')) {
      return this.toolCall('trackProgress', {
        learningData: user,
        skill: this.extractSkill(user) ?? 'javascript',
      });
    }

    return this.response('Progress tracking complete. Return progress metrics, achievements, and recommendations.');
  }

  private runCoach(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: analyzeLearningRequest]')) {
      return this.toolCall('analyzeLearningRequest', { input: user });
    }

    if (!transcript.includes('[Tool: getResources]')) {
      return this.toolCall('getResources', { input: user });
    }

    if (!transcript.includes('[Tool: buildCurriculum]')) {
      return this.toolCall('buildCurriculum', { input: user });
    }

    if (!transcript.includes('[Tool: trackProgress]')) {
      return this.toolCall('trackProgress', { input: user });
    }

    return this.response('Personal learning plan complete. Combine learning profile, resources, curriculum, and progress tracking into a comprehensive plan.');
  }

  private pickRoute(text: string): string {
    const lower = text.toLowerCase();
    if (/\bcurriculum|plan|schedule|roadmap|learning path\b/.test(lower)) {
      return 'planner';
    }

    if ((/\bresource|find|search|course|tutorial|book\b/).test(lower)) {
      return 'search';
    }

    if ((/\bprogress|track|log|record|completed\b/).test(lower)) {
      return 'tracker';
    }

    return 'intake';
  }

  private summarizeFromContext(context: string): string {
    const result = context
      .split('Result:')
      .pop()
      ?.split('Decide the next action.')[0]
      ?.trim();
    return result || 'The learning planning request was routed and completed.';
  }

  private extractOriginalTask(prompt: string): string {
    const match = prompt.match(/Original task:\s*([\s\S]*?)(?:\n\n|$)/i);
    return match?.[1]?.trim() || prompt;
  }

  private toolCall(name: string, args: Record<string, unknown>): LLMChatResponse {
    const call: LLMToolCall = {
      id: `call_${name}_${Date.now()}`,
      type: 'function',
      function: {
        name,
        arguments: JSON.stringify(args),
      },
    };

    return {
      content: `Calling ${name}.`,
      tool_calls: [call],
      finishReason: 'tool_calls',
    };
  }

  private response(content: string): LLMChatResponse {
    return {
      content,
      finishReason: 'stop',
      usage: {
        promptTokens: 0,
        completionTokens: content.length,
        totalTokens: content.length,
      },
    };
  }

  private extractUserId(text: string): string | undefined {
    return text.match(/\blearner-\w+\b/i)?.[0].toLowerCase();
  }

  private extractSkill(text: string): string | undefined {
    const skills = ['javascript', 'python', 'react', 'machine-learning', 'data-science', 'ui-ux-design', 'nodejs', 'system-design', 'communication', 'clean-code'];
    const lower = text.toLowerCase();
    for (const skill of skills) {
      if (lower.includes(skill)) {
        return skill;
      }
    }
    return undefined;
  }

  private extractWeeks(text: string): number | undefined {
    const match = text.match(/(\d+)\s*(?:weeks?|week)\b/i);
    return match ? Number(match[1]) : undefined;
  }

  private extractHoursPerWeek(text: string): number | undefined {
    const match = text.match(/(\d+)\s*(?:hours?|hrs?|hour)\b/i);
    return match ? Number(match[1]) : undefined;
  }

  private extractCurrentLevel(text: string): string {
    const lower = text.toLowerCase();
    if (lower.includes('beginner') || lower.includes('new') || lower.includes('starting')) return 'beginner';
    if (lower.includes('intermediate') || lower.includes('some experience')) return 'intermediate';
    if (lower.includes('advanced') || lower.includes('experienced')) return 'advanced';
    return 'beginner';
  }
}

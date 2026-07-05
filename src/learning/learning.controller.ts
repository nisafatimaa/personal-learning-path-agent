import { Body, Controller, Get, Post } from '@hazeljs/core';
import { AgentService } from '@hazeljs/agent';
import type { AgentExecutionResult } from '@hazeljs/agent';
import { LearningCoachAgent } from '../agents/learning-coach.agent';
import { LearningIntakeAgent } from '../agents/learning-intake.agent';
import { ResourceSearchAgent } from '../agents/resource-search.agent';
import { CurriculumPlannerAgent } from '../agents/curriculum-planner.agent';
import { ProgressTrackerAgent } from '../agents/progress-tracker.agent';
import { LearningPlanningLocalLLMProvider } from '../providers/learning-planning-llm.provider';
import { LearningKnowledgeBaseService } from './learning-kb.service';

interface LearningRequestBody {
  message: string;
  userId?: string;
  sessionId?: string;
}

@Controller('learning')
export class LearningController {
  private runtimeConfigured = false;

  constructor(
    private readonly agentService: AgentService,
    private readonly knowledgeBase: LearningKnowledgeBaseService
  ) {}

  @Post('intake')
  async intake(@Body() body: LearningRequestBody) {
    return this.executeAgent('LearningIntakeAgent', body);
  }

  @Post('resources')
  async resources(@Body() body: LearningRequestBody) {
    return this.executeAgent('ResourceSearchAgent', body);
  }

  @Post('curriculum')
  async curriculum(@Body() body: LearningRequestBody) {
    return this.executeAgent('CurriculumPlannerAgent', body);
  }

  @Post('progress')
  async progress(@Body() body: LearningRequestBody) {
    return this.executeAgent('ProgressTrackerAgent', body);
  }

  @Post('coach')
  async coach(@Body() body: LearningRequestBody) {
    return this.executeAgent('LearningCoachAgent', body);
  }

  @Post('supervisor')
  async supervisor(@Body() body: LearningRequestBody) {
    this.ensureRuntimeConfigured();
    const runtime = this.agentService.getRuntime();
    const supervisor = runtime.createSupervisor({
      name: 'learning-planning-supervisor',
      workers: ['LearningIntakeAgent', 'ResourceSearchAgent', 'CurriculumPlannerAgent', 'ProgressTrackerAgent'],
      maxRounds: 4,
      systemPrompt:
        'You supervise a learning planning assistant. Route learning analysis to LearningIntakeAgent, resource questions to ResourceSearchAgent, curriculum creation to CurriculumPlannerAgent, and progress tracking to ProgressTrackerAgent. Finish as soon as the delegated result is sufficient.',
    });

    const result = await supervisor.run(body.message, {
      sessionId: body.sessionId,
      userId: body.userId,
    });

    return {
      response: result.response,
      success: result.success,
      rounds: result.rounds.map((round) => ({
        round: round.round,
        worker: round.decision.worker ?? 'supervisor',
        action: round.decision.action,
        thought: round.decision.thought ?? null,
      })),
      duration: result.totalDuration,
    };
  }

  @Post('rag/search')
  async ragSearch(@Body() body: { query: string; topK?: number }) {
    return this.knowledgeBase.answer(body.query, body.topK ?? 3);
  }

  @Get('runtime')
  async runtime() {
    this.ensureRuntimeConfigured();
    const runtime = this.agentService.getRuntime();
    return {
      agents: runtime.getAgents(),
      tools: Object.fromEntries(
        runtime.getAgents().map((agent) => [
          agent,
          runtime.getAgentTools(agent).map((tool) => tool.name),
        ])
      ),
      metrics: runtime.getMetricsSummary(),
      circuitBreaker: runtime.getCircuitBreakerStatus(),
      rateLimiter: runtime.getRateLimiterStatus(),
      health: await runtime.healthCheck(),
    };
  }

  private async executeAgent(agentName: string, body: LearningRequestBody) {
    this.ensureRuntimeConfigured();
    const result = await this.agentService.execute(agentName, body.message, {
      sessionId: body.sessionId,
      userId: body.userId,
      enableMemory: true,
      enableRAG: agentName === 'ResourceSearchAgent',
      metadata: {
        channel: 'api',
        demo: 'personal-learning-path-agent',
      },
    });

    return this.formatExecution(result);
  }

  private formatExecution(result: AgentExecutionResult) {
    return {
      executionId: result.executionId,
      agentId: result.agentId,
      state: result.state,
      response: result.response,
      error: result.error?.message,
      duration: result.duration,
      steps: result.steps.map((step) => ({
        step: step.stepNumber,
        state: step.state,
        action: step.action?.type,
        tool: step.action?.toolName ?? null,
        toolInput: step.action?.toolInput ?? null,
        toolOutput: step.result?.output ?? null,
        error: step.error?.message ?? step.result?.error ?? null,
        duration: step.duration ?? null,
      })),
    };
  }

  private ensureRuntimeConfigured() {
    if (this.runtimeConfigured) {
      return;
    }

    const runtime = this.agentService.getRuntime();
    runtime.setLLMProvider(new LearningPlanningLocalLLMProvider());
    (runtime as unknown as { toolRegistry?: { clear: () => void } }).toolRegistry?.clear();

    const registeredAgents = new Set(runtime.getAgents());
    if (!registeredAgents.has('LearningIntakeAgent')) {
      runtime.registerAgent(LearningIntakeAgent);
    }
    if (!registeredAgents.has('ResourceSearchAgent')) {
      runtime.registerAgent(ResourceSearchAgent as new (...args: unknown[]) => unknown);
    }
    if (!registeredAgents.has('CurriculumPlannerAgent')) {
      runtime.registerAgent(CurriculumPlannerAgent);
    }
    if (!registeredAgents.has('ProgressTrackerAgent')) {
      runtime.registerAgent(ProgressTrackerAgent);
    }
    if (!registeredAgents.has('LearningCoachAgent')) {
      runtime.registerAgent(LearningCoachAgent);
    }

    runtime.registerAgentInstance('LearningIntakeAgent', new LearningIntakeAgent());
    runtime.registerAgentInstance('ResourceSearchAgent', new ResourceSearchAgent(this.knowledgeBase));
    runtime.registerAgentInstance('CurriculumPlannerAgent', new CurriculumPlannerAgent());
    runtime.registerAgentInstance('ProgressTrackerAgent', new ProgressTrackerAgent());
    runtime.registerAgentInstance('LearningCoachAgent', new LearningCoachAgent());
    this.runtimeConfigured = true;
  }
}

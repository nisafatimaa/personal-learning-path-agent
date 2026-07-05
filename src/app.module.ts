import { HazelModule } from '@hazeljs/core';
import { AIModule } from '@hazeljs/ai';
import { AgentModule } from '@hazeljs/agent';
import { CacheModule } from '@hazeljs/cache';
import { ConfigModule } from '@hazeljs/config';
import { GuardrailsModule } from '@hazeljs/guardrails';
import { InspectorModule } from '@hazeljs/inspector';
import { RAGModule } from '@hazeljs/rag';
import { LearningCoachAgent } from './agents/learning-coach.agent';
import { LearningIntakeAgent } from './agents/learning-intake.agent';
import { ResourceSearchAgent } from './agents/resource-search.agent';
import { CurriculumPlannerAgent } from './agents/curriculum-planner.agent';
import { ProgressTrackerAgent } from './agents/progress-tracker.agent';
import { HealthController } from './health.controller';
import { LearningPlanningLocalLLMProvider } from './providers/learning-planning-llm.provider';
import { LearningController } from './learning/learning.controller';
import { LearningKnowledgeBaseService } from './learning/learning-kb.service';

@HazelModule({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env', '.env.local'],
      isGlobal: true,
    }) as any,
    CacheModule.forRoot({
      strategy: 'memory',
      isGlobal: true,
    }) as any,
    InspectorModule.forRoot({
      inspectorBasePath: '/__hazel',
      developmentOnly: true,
    }) as any,
    GuardrailsModule.forRoot({
      redactPIIByDefault: true,
      blockInjectionByDefault: true,
      blockToxicityByDefault: true,
    }) as any,
    AIModule,
    RAGModule,
    AgentModule.forRoot({
      runtime: {
        llmProvider: new LearningPlanningLocalLLMProvider(),
        defaultMaxSteps: 8,
        defaultTimeout: 15000,
        enableObservability: true,
        enableMetrics: true,
        enableRetry: true,
        enableCircuitBreaker: true,
        rateLimitPerMinute: 120,
      },
    }) as any,
  ],
  controllers: [HealthController, LearningController],
  providers: [
    LearningKnowledgeBaseService,
    LearningIntakeAgent,
    ResourceSearchAgent,
    CurriculumPlannerAgent,
    ProgressTrackerAgent,
    LearningCoachAgent,
  ],
})
export class AppModule {}

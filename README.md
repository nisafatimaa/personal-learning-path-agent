# HazelJS Personal Learning Path Agent

An easy HazelJS agents blog example that still uses production-minded patterns for learning path automation.

It demonstrates:

- `@Agent`, `@Tool`, and `@Delegate` for focused agent responsibilities
- `AgentModule.forRoot()` with observability, metrics, retries, circuit breaker, and rate limiting
- Supervisor routing across learning intake, resource search, curriculum planning, and progress tracking specialists
- RAG over learning resource database with `RAGPipeline` and `MemoryVectorStore`
- Guardrails for safer learning recommendations
- Evals with `@hazeljs/eval`
- Built-in HazelJS Inspector at `/__hazel`

## Run

```bash
npm install
npm run build
npm run eval
npm run dev
```

The app listens on `http://localhost:3000` by default.

## Try It

```bash
curl -s -X POST http://localhost:3000/learning/supervisor \
  -H 'content-type: application/json' \
  -d '{"message":"I want to learn JavaScript, beginner level, 10 hours per week for 8 weeks. Plan my learning path.","userId":"learner-1"}'
```

Open the inspector:

```txt
http://localhost:3000/__hazel
```

The demo uses a deterministic local provider, so no API key is required.

## Architecture

### Agents

- **LearningIntakeAgent**: Extracts learning goals, skill level, time availability, learning style, and preferences
- **ResourceSearchAgent**: Retrieves learning resources from the knowledge base using RAG
- **CurriculumPlannerAgent**: Creates week-by-week curricula with milestones and progression
- **ProgressTrackerAgent**: Tracks learning progress, calculates metrics, and suggests improvements
- **LearningCoachAgent**: Orchestrates the workflow with supervisor routing

### Features

- **Multi-agent delegation**: Each agent handles a specific aspect of learning planning
- **RAG-powered resource search**: Semantic search over learning resource database
- **Goal optimization**: Considers learning goals, time constraints, and skill levels
- **Curriculum structuring**: Creates realistic learning paths with milestones and progression
- **Progress tracking**: Provides metrics, achievements, and recommendations
- **Guardrails**: PII redaction and content safety for learning recommendations

## HazelJS Packages Used

- `@hazeljs/agent` ^1.0.3 - Agent runtime with tools, memory, and delegation
- `@hazeljs/ai` ^1.0.3 - AI integration module
- `@hazeljs/cache` ^1.0.3 - Caching layer
- `@hazeljs/config` ^1.0.3 - Configuration management
- `@hazeljs/core` ^1.0.3 - Core framework with DI and routing
- `@hazeljs/eval` ^1.0.3 - Evaluation toolkit
- `@hazeljs/guardrails` ^1.0.3 - Content safety and PII handling
- `@hazeljs/inspector` ^1.0.3 - Runtime inspector and DevTools
- `@hazeljs/observability` ^1.0.3 - OpenTelemetry observability
- `@hazeljs/prompts` ^1.0.3 - Prompt engineering utilities
- `@hazeljs/rag` ^1.0.3 - Retrieval-augmented generation
- `@hazeljs/resilience` ^1.0.3 - Resilience patterns (retry, circuit breaker)

## License

Apache-2.0

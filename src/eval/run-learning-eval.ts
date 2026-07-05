import { LearningIntakeAgent } from '../agents/learning-intake.agent';
import { ResourceSearchAgent } from '../agents/resource-search.agent';
import { CurriculumPlannerAgent } from '../agents/curriculum-planner.agent';
import { ProgressTrackerAgent } from '../agents/progress-tracker.agent';
import { LearningCoachAgent } from '../agents/learning-coach.agent';
import { LearningKnowledgeBaseService } from '../learning/learning-kb.service';

async function runLearningEval() {
  const knowledgeBase = new LearningKnowledgeBaseService();
  await knowledgeBase.onModuleInit();

  console.log('Running Personal Learning Path Agent Evaluation...\n');

  console.log('=== Learning Intake Agent ===');
  
  const learningIntakeAgent = new LearningIntakeAgent();
  
  try {
    const result1 = await learningIntakeAgent.extractLearningProfile({
      message: 'I want to learn JavaScript, beginner level, 10 hours per week for 8 weeks',
      userId: 'learner-1',
    });
    const passed1 = 
      result1.skill === 'javascript' &&
      result1.currentLevel === 'beginner' &&
      result1.timeAvailable.hoursPerWeek === 10;
    console.log(`${passed1 ? '✓' : '✗'} Extract JavaScript learning goal and beginner level`);
  } catch (error) {
    console.log(`✗ Extract JavaScript learning goal and beginner level - Error: ${error}`);
  }

  try {
    const result2 = await learningIntakeAgent.extractLearningProfile({
      message: 'Learn Python for data science, intermediate, 15 hours per week',
      userId: 'learner-2',
    });
    const passed2 = 
      result2.skill === 'python' &&
      result2.currentLevel === 'intermediate' &&
      result2.timeAvailable.hoursPerWeek === 15;
    console.log(`${passed2 ? '✓' : '✗'} Extract Python data science goal and intermediate level`);
  } catch (error) {
    console.log(`✗ Extract Python data science goal and intermediate level - Error: ${error}`);
  }

  console.log('\n=== Resource Search Agent ===');
  
  const resourceSearchAgent = new ResourceSearchAgent(knowledgeBase);

  try {
    const result1 = await resourceSearchAgent.searchResources({ query: 'Find JavaScript beginner courses', topK: 3 });
    const parsed1 = JSON.parse(JSON.stringify(result1));
    const hasJavaScript = parsed1.sources?.some((s: any) => s.skill === 'javascript');
    console.log(`${hasJavaScript ? '✓' : '✗'} Find JavaScript beginner resources`);
  } catch (error) {
    console.log(`✗ Find JavaScript beginner resources - Error: ${error}`);
  }

  try {
    const result2 = await resourceSearchAgent.searchResources({ query: 'Machine learning intermediate courses', topK: 3 });
    const parsed2 = JSON.parse(JSON.stringify(result2));
    const hasML = parsed2.sources?.some((s: any) => s.skill === 'machine-learning');
    console.log(`${hasML ? '✓' : '✗'} Find machine learning intermediate resources`);
  } catch (error) {
    console.log(`✗ Find machine learning intermediate resources - Error: ${error}`);
  }

  console.log('\n=== Curriculum Planner Agent ===');
  
  const curriculumPlannerAgent = new CurriculumPlannerAgent();

  try {
    const result = await curriculumPlannerAgent.createCurriculum({
      skill: 'javascript',
      weeks: 8,
      hoursPerWeek: 10,
      currentLevel: 'beginner',
    });
    const passed = result.weeks === 8 && result.curriculum.length === 8;
    console.log(`${passed ? '✓' : '✗'} Create 8-week JavaScript curriculum`);
  } catch (error) {
    console.log(`✗ Create 8-week JavaScript curriculum - Error: ${error}`);
  }

  console.log('\n=== Progress Tracker Agent ===');
  
  const progressTrackerAgent = new ProgressTrackerAgent();

  try {
    const result = await progressTrackerAgent.trackProgress({
      learningData: 'Completed 3 weeks of learning and built 2 projects',
      skill: 'javascript',
    });
    const passed = result.metrics.length > 0 && result.achievements.length > 0;
    console.log(`${passed ? '✓' : '✗'} Track progress and generate metrics`);
  } catch (error) {
    console.log(`✗ Track progress and generate metrics - Error: ${error}`);
  }

  console.log('\nEvaluation complete!');
}

runLearningEval().catch((error) => {
  console.error('Evaluation failed:', error);
  process.exit(1);
});

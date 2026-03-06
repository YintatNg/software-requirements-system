import { writable, derived, get } from 'svelte/store';
import type { QuestionnaireState, Question, Report } from '$lib/types/questionnaire';
import { initialSections, initialQuestions } from '$lib/data/initialData';

// 验证答案是否有效
function isValidAnswer(value: any, _question: Question): boolean {
  if (value === null || value === undefined || value === '') {
    return false;
  }
  
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  
  return true;
}

// 验证当前问题是否已回答
export function validateCurrentQuestion(state: QuestionnaireState): { isValid: boolean; message?: string } {
  const question = state.questions[state.currentQuestionId];
  const answer = state.answers[state.currentQuestionId];
  
  if (!question) {
    return { isValid: true };
  }
  
  // 如果已跳过，无需验证
  if (answer?.skipped) {
    return { isValid: true };
  }
  
  // 必填验证
  if (question.isRequired) {
    if (!answer || !isValidAnswer(answer.value, question)) {
      return { 
        isValid: false, 
        message: '这个问题是必填的，请先回答' 
      };
    }
  }
  
  return { isValid: true };
}

// 创建初始状态
const createInitialState = (): QuestionnaireState => ({
  sections: initialSections,
  questions: Object.fromEntries(initialQuestions.map(q => [q.id, q])),
  answers: {},
  currentSectionId: initialSections[0].id,
  currentQuestionId: initialSections[0].questions[0],
  progress: 0,
  completed: false
});

// 主Store
function createQuestionnaireStore() {
  const { subscribe, set, update } = writable<QuestionnaireState>(createInitialState());

  return {
    subscribe,
    
    // 设置答案
    setAnswer: (questionId: string, value: any) => {
      update(state => {
        const newAnswers = {
          ...state.answers,
          [questionId]: {
            questionId,
            value,
            skipped: false,
            timestamp: new Date()
          }
        };
        return calculateProgress({ ...state, answers: newAnswers });
      });
    },
    
    // 跳过问题
    skipQuestion: (questionId: string) => {
      update(state => {
        const question = state.questions[questionId];
        if (question?.isRequired) {
          return state; // 必填问题不能跳过
        }
        
        const newAnswers = {
          ...state.answers,
          [questionId]: {
            questionId,
            value: null,
            skipped: true,
            timestamp: new Date()
          }
        };
        return calculateProgress({ ...state, answers: newAnswers });
      });
    },
    
    // 导航到指定问题
    goToQuestion: (questionId: string) => {
      update(state => {
        const question = state.questions[questionId];
        if (!question) return state;
        
        return {
          ...state,
          currentQuestionId: questionId,
          currentSectionId: question.sectionId
        };
      });
    },
    
    // 下一个问题（带验证）
    nextQuestion: () => {
      update(state => {
        // 验证当前问题
        const validation = validateCurrentQuestion(state);
        if (!validation.isValid) {
          // 验证失败，不跳转
          return state;
        }
        
        const nextId = getNextQuestionId(state);
        if (nextId === 'complete') {
          return { ...state, completed: true };
        }
        
        const nextQuestion = state.questions[nextId];
        return {
          ...state,
          currentQuestionId: nextId,
          currentSectionId: nextQuestion.sectionId
        };
      });
    },
    
    // 上一个问题
    prevQuestion: () => {
      update(state => {
        const prevId = getPrevQuestionId(state);
        if (!prevId) return state;
        
        const prevQuestion = state.questions[prevId];
        return {
          ...state,
          currentQuestionId: prevId,
          currentSectionId: prevQuestion.sectionId
        };
      });
    },
    
    // 生成报告
    generateReport: (): Report => {
      const state = get(questionnaireStore);
      const totalQuestions = Object.keys(state.questions).length;
      const answers = Object.values(state.answers);
      
      const answeredQuestions = answers.filter(a => 
        !a.skipped && isValidAnswer(a.value, state.questions[a.questionId])
      ).length;
      
      const skippedQuestions = answers.filter(a => a.skipped).length;
      const requiredQuestions = Object.values(state.questions).filter(q => q.isRequired);
      const requiredAnsweredCount = requiredQuestions.filter(
        q => state.answers[q.id] && 
        !state.answers[q.id].skipped && 
        isValidAnswer(state.answers[q.id].value, q)
      ).length;
      
      const completenessScore = Math.round((answeredQuestions / totalQuestions) * 100);
      
      return {
        generatedAt: new Date(),
        totalQuestions,
        answeredQuestions,
        skippedQuestions,
        requiredQuestionsAnswered: requiredAnsweredCount,
        sections: state.sections.map(section => ({
          section,
          questions: section.questions.map(questionId => ({
            question: state.questions[questionId],
            answer: state.answers[questionId]
          }))
        })),
        completenessScore,
        summary: {
          answeredCount: answeredQuestions,
          skippedCount: skippedQuestions,
          requiredCount: requiredQuestions.length,
          requiredAnsweredCount
        }
      };
    },
    
    // 重置问卷
    reset: () => {
      set(createInitialState());
    },
    
    // 验证当前问题
    validateCurrent: () => {
      return validateCurrentQuestion(get(questionnaireStore));
    }
  };
}

// 辅助函数：计算进度
function calculateProgress(state: QuestionnaireState): QuestionnaireState {
  const totalQuestions = Object.keys(state.questions).length;
  const answeredQuestions = Object.values(state.answers).filter(
    a => !a.skipped && isValidAnswer(a.value, state.questions[a.questionId])
  ).length;
  
  const progress = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;
  
  return {
    ...state,
    progress: Math.round(progress)
  };
}

// 辅助函数：获取下一个问题ID
function getNextQuestionId(state: QuestionnaireState): string {
  const currentQuestion = state.questions[state.currentQuestionId];
  const currentAnswer = state.answers[state.currentQuestionId];
  
  // 检查条件跳转
  if (currentAnswer?.value && currentQuestion.options) {
    let selectedOption = null;
    
    if (Array.isArray(currentAnswer.value)) {
      // 对于多选
      for (const val of currentAnswer.value) {
        const option = currentQuestion.options.find(opt => opt.id === val);
        if (option?.nextQuestionId) {
          selectedOption = option;
          break;
        }
      }
    } else {
      // 对于单选
      selectedOption = currentQuestion.options.find(opt => opt.id === currentAnswer.value);
    }
    
    if (selectedOption?.nextQuestionId) {
      return selectedOption.nextQuestionId;
    }
  }
  
  // 线性导航
  const currentSection = state.sections.find(s => s.id === state.currentSectionId);
  if (!currentSection) return 'complete';
  
  const currentIndex = currentSection.questions.indexOf(state.currentQuestionId);
  if (currentIndex < currentSection.questions.length - 1) {
    return currentSection.questions[currentIndex + 1];
  }
  
  // 下一节
  const sectionIndex = state.sections.findIndex(s => s.id === state.currentSectionId);
  if (sectionIndex < state.sections.length - 1) {
    return state.sections[sectionIndex + 1].questions[0];
  }
  
  return 'complete';
}

// 辅助函数：获取上一个问题ID
function getPrevQuestionId(state: QuestionnaireState): string | null {
  const currentSection = state.sections.find(s => s.id === state.currentSectionId);
  if (!currentSection) return null;
  
  const currentIndex = currentSection.questions.indexOf(state.currentQuestionId);
  if (currentIndex > 0) {
    return currentSection.questions[currentIndex - 1];
  }
  
  // 上一节
  const sectionIndex = state.sections.findIndex(s => s.id === state.currentSectionId);
  if (sectionIndex > 0) {
    const prevSection = state.sections[sectionIndex - 1];
    return prevSection.questions[prevSection.questions.length - 1];
  }
  
  return null;
}

export const questionnaireStore = createQuestionnaireStore();

// 派生Store
export const currentQuestion = derived(questionnaireStore, $store => 
  $store.questions[$store.currentQuestionId]
);

export const currentSection = derived(questionnaireStore, $store => 
  $store.sections.find(s => s.id === $store.currentSectionId)
);

export const isLastQuestion = derived(questionnaireStore, $store => 
  getNextQuestionId($store) === 'complete'
);

export const isFirstQuestion = derived(questionnaireStore, $store => 
  getPrevQuestionId($store) === null
);

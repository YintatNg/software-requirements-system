export interface Question {
  id: string;
  text: string;
  sectionId: string;
  type: 'text' | 'select' | 'radio' | 'checkbox' | 'textarea' | 'number';
  options?: { id: string; label: string; nextQuestionId?: string }[];
  isRequired: boolean;
  conditionalLogic?: {
    dependsOn: string;
    value: any;
  };
  helpText?: string;
  placeholder?: string;
  validation?: {
    pattern?: RegExp;
    min?: number;
    max?: number;
  };
}

export interface Section {
  id: string;
  title: string;
  description: string;
  order: number;
  questions: string[]; // 问题ID数组
}

export interface Answer {
  questionId: string;
  value: any;
  skipped: boolean;
  timestamp: Date;
}

export interface QuestionnaireState {
  sections: Section[];
  questions: Record<string, Question>;
  answers: Record<string, Answer>;
  currentSectionId: string;
  currentQuestionId: string;
  progress: number;
  completed: boolean;
}

export interface Report {
  generatedAt: Date;
  totalQuestions: number;
  answeredQuestions: number;
  skippedQuestions: number;
  requiredQuestionsAnswered: number;
  sections: Array<{
    section: Section;
    questions: Array<{
      question: Question;
      answer?: Answer;
    }>;
  }>;
  completenessScore: number;
  summary: {
    answeredCount: number;
    skippedCount: number;
    requiredCount: number;
    requiredAnsweredCount: number;
  };
}

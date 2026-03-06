import type { Question, Section } from '$lib/types/questionnaire';

// 3个章节，10个问题
export const initialSections: Section[] = [
  {
    id: 'section-1',
    title: '项目基础信息',
    description: '收集项目的基本背景和需求',
    order: 1,
    questions: ['q1', 'q2', 'q3', 'q4']
  },
  {
    id: 'section-2',
    title: '技术需求',
    description: '详细技术栈和架构要求',
    order: 2,
    questions: ['q5', 'q6', 'q7', 'q8']
  },
  {
    id: 'section-3',
    title: '时间与预算',
    description: '项目时间线和预算限制',
    order: 3,
    questions: ['q9', 'q10']
  }
];

export const initialQuestions: Question[] = [
  // 第1节：项目基础信息
  {
    id: 'q1',
    sectionId: 'section-1',
    text: '项目名称是什么？',
    type: 'text',
    isRequired: true,
    placeholder: '请输入项目名称',
    helpText: '请为您的项目起一个清晰的名称'
  },
  {
    id: 'q2',
    sectionId: 'section-1',
    text: '项目的主要目标是什么？',
    type: 'textarea',
    isRequired: true,
    placeholder: '描述项目的主要目标和价值',
    helpText: '请详细说明项目希望达到的业务目标'
  },
  {
    id: 'q3',
    sectionId: 'section-1',
    text: '项目类型是什么？',
    type: 'select',
    isRequired: true,
    options: [
      { id: 'web', label: 'Web应用' },
      { id: 'mobile', label: '移动应用' },
      { id: 'desktop', label: '桌面应用' },
      { id: 'api', label: 'API服务' },
      { id: 'other', label: '其他' }
    ]
  },
  {
    id: 'q4',
    sectionId: 'section-1',
    text: '主要功能模块有哪些？',
    type: 'textarea',
    isRequired: false,
    placeholder: '列出主要的功能模块',
    helpText: '可跳过，如果还不明确'
  },
  
  // 第2节：技术需求
  {
    id: 'q5',
    sectionId: 'section-2',
    text: '前端框架偏好',
    type: 'checkbox',
    isRequired: false,
    options: [
      { id: 'react', label: 'React' },
      { id: 'vue', label: 'Vue.js' },
      { id: 'angular', label: 'Angular' },
      { id: 'svelte', label: 'Svelte' }
    ],
    helpText: '可选择多个（可选）'
  },
  {
    id: 'q6',
    sectionId: 'section-2',
    text: '是否需要数据库？',
    type: 'radio',
    isRequired: false,
    options: [
      { id: 'yes', label: '是', nextQuestionId: 'q7' },
      { id: 'no', label: '否' }
    ]
  },
  {
    id: 'q7',
    sectionId: 'section-2',
    text: '数据库类型选择',
    type: 'select',
    isRequired: false,
    options: [
      { id: 'postgresql', label: 'PostgreSQL' },
      { id: 'mysql', label: 'MySQL' },
      { id: 'mongodb', label: 'MongoDB' },
      { id: 'sqlite', label: 'SQLite' },
      { id: 'other', label: '其他' }
    ]
  },
  {
    id: 'q8',
    sectionId: 'section-2',
    text: '期望并发用户数',
    type: 'number',
    isRequired: false,
    placeholder: '例如：1000',
    validation: { min: 1 },
    helpText: '请输入数字'
  },
  
  // 第3节：时间与预算
  {
    id: 'q9',
    sectionId: 'section-3',
    text: '期望上线日期',
    type: 'text',
    isRequired: true,
    placeholder: 'YYYY-MM-DD'
  },
  {
    id: 'q10',
    sectionId: 'section-3',
    text: '项目预算范围',
    type: 'select',
    isRequired: false,
    options: [
      { id: 'budget1', label: '低于10,000元' },
      { id: 'budget2', label: '10,000 - 50,000元' },
      { id: 'budget3', label: '50,000 - 100,000元' },
      { id: 'budget4', label: '100,000元以上' },
      { id: 'budget5', label: '未确定' }
    ]
  }
];
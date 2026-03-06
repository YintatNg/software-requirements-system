<script lang="ts">
  import { questionnaireStore, currentQuestion, currentSection, isLastQuestion, isFirstQuestion, validateCurrentQuestion } from '$lib/stores/questionnaire';
  import QuestionRenderer from '$lib/components/QuestionRenderer.svelte';
  import ReportView from '$lib/components/ReportView.svelte';
  
  $: store = $questionnaireStore;
  $: currentQ = $currentQuestion;
  $: currentS = $currentSection;
  $: lastQ = $isLastQuestion;
  $: firstQ = $isFirstQuestion;
  
  let validationError = '';
  let showValidationError = false;
  let showReport = false;
  
  const handleNextQuestion = () => {
    // 验证当前问题
    const validation = validateCurrentQuestion(store);
    
    if (!validation.isValid) {
      validationError = validation.message || '请先回答这个问题';
      showValidationError = true;
      
      setTimeout(() => {
        showValidationError = false;
      }, 3000);
      
      return;
    }
    
    validationError = '';
    showValidationError = false;
    
    // 如果是最后一题，验证所有必填问题
    if (lastQ) {
      const allRequiredAnswered = validateAllRequiredQuestions();
      if (!allRequiredAnswered.isValid) {
        validationError = allRequiredAnswered.message || '请先完成所有必填问题';
        showValidationError = true;
        
        if (allRequiredAnswered.firstUnansweredId) {
          questionnaireStore.goToQuestion(allRequiredAnswered.firstUnansweredId);
        }
        
        setTimeout(() => {
          showValidationError = false;
        }, 3000);
        
        return;
      }
      
      // 完成问卷
      questionnaireStore.nextQuestion();
      showReport = true;
    } else {
      // 跳转到下一题
      questionnaireStore.nextQuestion();
    }
  };
  
  const validateAllRequiredQuestions = () => {
    const requiredQuestions = Object.values(store.questions)
      .filter(q => q.isRequired)
      .sort((a, b) => store.sections.findIndex(s => s.id === a.sectionId) - store.sections.findIndex(s => s.id === b.sectionId));
    
    for (const question of requiredQuestions) {
      const answer = store.answers[question.id];
      const isValid = answer && !answer.skipped && isValidAnswer(answer.value, question);
      
      if (!isValid) {
        return {
          isValid: false,
          message: `"${question.text}" 是必填问题，请先回答`,
          firstUnansweredId: question.id
        };
      }
    }
    
    return { isValid: true };
  };
  
  const isValidAnswer = (value: any, question: any) => {
    if (value === null || value === undefined || value === '') {
      return false;
    }
    
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    
    return true;
  };
</script>

<div class="min-h-screen bg-gray-50 p-4">
  <div class="max-w-7xl mx-auto">
    {#if store.completed && showReport}
      <!-- 报告视图 -->
      <ReportView />
    {:else}
      <!-- 问卷界面 -->
      <header class="bg-white shadow rounded-lg p-6 mb-6">
        <h1 class="text-2xl font-bold text-gray-800 mb-2">软件开发需求收集系统</h1>
        <p class="text-gray-600">通过动态问卷收集项目需求，生成详细报告</p>
        
        <div class="mt-6">
          <div class="flex justify-between text-sm text-gray-600 mb-1">
            <span>整体进度</span>
            <span>{store.progress}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div
              class="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style="width: {store.progress}%"
            ></div>
          </div>
        </div>
      </header>
      
      {#if showValidationError}
        <div class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg animate-fade-in">
          <div class="flex items-center">
            <svg class="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
            <span class="text-red-800 font-medium">{validationError}</span>
          </div>
        </div>
      {/if}
      
      {#if store.completed}
        <!-- 完成提示 -->
        <div class="bg-white shadow rounded-lg p-8 text-center">
          <div class="text-5xl mb-4">🎉</div>
          <h2 class="text-2xl font-bold text-gray-800 mb-4">问卷完成！</h2>
          <p class="text-gray-600 mb-6">感谢您完成需求收集问卷</p>
          <div class="space-x-4">
            <button
              on:click={() => {
                showReport = true;
              }}
              class="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              查看详细报告
            </button>
            <button
              on:click={() => questionnaireStore.reset()}
              class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              重新开始问卷
            </button>
          </div>
        </div>
      {:else}
        <div class="flex gap-6">
          <!-- 左侧导航 -->
          <div class="w-64 flex-shrink-0">
            <div class="bg-white shadow rounded-lg p-4 sticky top-6">
              <h3 class="font-semibold text-gray-800 mb-4">章节导航</h3>
              
              {#each store.sections as section}
                <div class="mb-4">
                  <button
                    on:click={() => {
                      if (section.questions[0]) {
                        questionnaireStore.goToQuestion(section.questions[0]);
                      }
                    }}
                    class="w-full text-left p-3 rounded hover:bg-gray-50
                      {section.id === store.currentSectionId
                        ? 'bg-blue-50 border border-blue-200'
                        : 'border'}"
                  >
                    <h4 class="font-medium text-gray-700 mb-1">{section.title}</h4>
                    <p class="text-xs text-gray-500">{section.description}</p>
                    <div class="text-xs text-gray-400 mt-1">
                      {section.questions.length} 个问题
                    </div>
                  </button>
                </div>
              {/each}
            </div>
          </div>
          
          <!-- 主内容 -->
          <div class="flex-1">
            {#if currentS}
              <div class="bg-white shadow rounded-lg p-6 mb-6">
                <h2 class="text-xl font-semibold text-gray-800 mb-2">{currentS.title}</h2>
                <p class="text-gray-600">{currentS.description}</p>
              </div>
            {/if}
            
            {#if currentQ}
              <div class="mb-6">
                <div class="flex justify-between items-center mb-4">
                  <div class="flex items-center space-x-3">
                    <span class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                      问题 {Object.keys(store.questions).indexOf(store.currentQuestionId) + 1}/{Object.keys(store.questions).length}
                    </span>
                    {#if currentQ.isRequired}
                      <span class="px-2 py-1 bg-red-100 text-red-600 rounded text-xs">必填</span>
                    {/if}
                  </div>
                </div>
                
                <QuestionRenderer
                  question={currentQ}
                  answer={store.answers[store.currentQuestionId]}
                />
              </div>
            {/if}
            
            <div class="flex justify-between bg-white shadow rounded-lg p-6">
              <button
                on:click={() => questionnaireStore.prevQuestion()}
                disabled={firstQ}
                class="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                上一题
              </button>
              
              {#if lastQ}
                <button
                  on:click={handleNextQuestion}
                  class="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  完成问卷
                </button>
              {:else}
                <button
                  on:click={handleNextQuestion}
                  class="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  下一题
                </button>
              {/if}
            </div>
          </div>
        </div>
      {/if}
    {/if}
  </div>
</div>

<style>
  @import 'tailwindcss';
  
  @keyframes fade-in {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .animate-fade-in {
    animation: fade-in 0.3s ease-out;
  }
</style>
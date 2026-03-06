<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import type { ECharts } from 'echarts';
  import type { Report } from '$lib/types/questionnaire';
  import { questionnaireStore } from '$lib/stores/questionnaire';
  import { createCompletionChart, createSectionChart } from '$lib/utils/charts';
  
  let chartInstance1: ECharts | null = null;
  let chartInstance2: ECharts | null = null;
  let report: Report = questionnaireStore.generateReport();
  
  onMount(() => {
    chartInstance1 = createCompletionChart('completion-chart', report);
    chartInstance2 = createSectionChart('section-chart', report);
  });
  
  onDestroy(() => {
    if (chartInstance1) chartInstance1.dispose();
    if (chartInstance2) chartInstance2.dispose();
  });
  
  const exportReport = () => {
    const dataStr = JSON.stringify(report, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `需求报告_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    alert('报告已导出为JSON文件');
  };
  
  const printReport = () => {
    window.print();
  };
  
  const refreshReport = () => {
    report = questionnaireStore.generateReport();
    if (chartInstance1) chartInstance1.dispose();
    if (chartInstance2) chartInstance2.dispose();
    
    setTimeout(() => {
      chartInstance1 = createCompletionChart('completion-chart', report);
      chartInstance2 = createSectionChart('section-chart', report);
    }, 100);
  };
</script>

<!-- 模板部分保持不变 -->

<div class="report-container">
  <!-- 报告头部 -->
  <div class="bg-white rounded-xl shadow-lg p-8 mb-8">
    <div class="flex justify-between items-start mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">软件开发需求收集报告</h1>
        <p class="text-gray-600">生成时间: {report.generatedAt.toLocaleString('zh-CN')}</p>
      </div>
      
      <div class="flex space-x-3">
        <button
          on:click={refreshReport}
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>刷新报告</span>
        </button>
        <button
          on:click={exportReport}
          class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>导出JSON</span>
        </button>
        <button
          on:click={printReport}
          class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center space-x-2"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          <span>打印</span>
        </button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div class="bg-blue-50 p-6 rounded-xl border border-blue-100">
        <div class="text-3xl font-bold text-blue-600 mb-2">{report.totalQuestions}</div>
        <div class="text-sm text-gray-600">总问题数</div>
      </div>
      <div class="bg-green-50 p-6 rounded-xl border border-green-100">
        <div class="text-3xl font-bold text-green-600 mb-2">{report.answeredQuestions}</div>
        <div class="text-sm text-gray-600">已回答</div>
      </div>
      <div class="bg-yellow-50 p-6 rounded-xl border border-yellow-100">
        <div class="text-3xl font-bold text-yellow-600 mb-2">{report.skippedQuestions}</div>
        <div class="text-sm text-gray-600">已跳过</div>
      </div>
      <div class="bg-red-50 p-6 rounded-xl border border-red-100">
        <div class="text-3xl font-bold text-red-600 mb-2">
          {report.requiredQuestionsAnswered}/{report.summary.requiredCount}
        </div>
        <div class="text-sm text-gray-600">必填完成</div>
      </div>
    </div>
    
    <!-- 完成度 -->
    <div class="mb-8">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold text-gray-800">整体完成度</h3>
        <span class="text-2xl font-bold text-blue-600">{report.completenessScore}%</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-4">
        <div 
          class="bg-blue-600 h-4 rounded-full transition-all duration-1000"
          style="width: {report.completenessScore}%"
        ></div>
      </div>
    </div>
    
    <!-- 图表区域 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      <div>
        <h3 class="text-lg font-semibold text-gray-800 mb-4">问题完成分布</h3>
        <div id="completion-chart" class="h-64"></div>
      </div>
      <div>
        <h3 class="text-lg font-semibold text-gray-800 mb-4">章节完成情况</h3>
        <div id="section-chart" class="h-64"></div>
      </div>
    </div>
  </div>
  
  <!-- 详细报告 -->
  <div class="space-y-6">
    {#each report.sections as sectionData, sectionIndex}
      <div class="bg-white rounded-xl shadow-lg overflow-hidden">
        <!-- 章节头部 -->
        <div class="bg-gray-50 px-8 py-6 border-b border-gray-200">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="text-xl font-semibold text-gray-900">
                第{sectionIndex + 1}章: {sectionData.section.title}
              </h3>
              <p class="text-gray-600 mt-1">{sectionData.section.description}</p>
            </div>
            <div class="text-right">
              <div class="text-sm text-gray-500">完成进度</div>
              <div class="text-lg font-bold text-blue-600">
                {sectionData.questions.filter(q => q.answer && !q.answer.skipped && q.answer.value).length}/{sectionData.questions.length}
              </div>
            </div>
          </div>
        </div>
        
        <!-- 问题列表 -->
        <div class="divide-y divide-gray-100">
          {#each sectionData.questions as questionData, questionIndex}
            <div class="px-8 py-6 hover:bg-gray-50/50 transition-colors
              {questionData.answer?.skipped ? 'bg-yellow-50/30' : ''}">
              
              <div class="flex items-start justify-between mb-4">
                <div class="flex-1">
                  <div class="flex items-center space-x-3 mb-2">
                    <span class="text-sm font-medium text-gray-500">
                      Q{sectionIndex + 1}.{questionIndex + 1}
                    </span>
                    {#if questionData.question.isRequired}
                      <span class="px-2 py-0.5 bg-red-100 text-red-600 rounded text-xs font-medium">
                        必填
                      </span>
                    {/if}
                    {#if questionData.answer?.skipped}
                      <span class="px-2 py-0.5 bg-yellow-100 text-yellow-600 rounded text-xs font-medium">
                        已跳过
                      </span>
                    {/if}
                  </div>
                  
                  <h4 class="font-medium text-gray-800">
                    {questionData.question.text}
                  </h4>
                  
                  {#if questionData.question.helpText}
                    <p class="text-sm text-gray-500 mt-1">{questionData.question.helpText}</p>
                  {/if}
                </div>
                
                <div class="ml-4">
                  {#if questionData.answer?.skipped}
                    <span class="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                      已跳过
                    </span>
                  {:else if questionData.answer?.value}
                    <span class="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                      已回答
                    </span>
                  {:else if questionData.question.isRequired}
                    <span class="px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-medium">
                      未回答
                    </span>
                  {:else}
                    <span class="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                      未回答
                    </span>
                  {/if}
                </div>
              </div>
              
              <!-- 答案内容 -->
              {#if questionData.answer?.skipped}
                <div class="mt-3">
                  <div class="text-sm text-gray-500">状态:</div>
                  <div class="text-gray-500 italic">用户选择跳过了此问题</div>
                </div>
              {:else if questionData.answer?.value}
                <div class="mt-3">
                  <div class="text-sm text-gray-500 mb-1">回答内容:</div>
                  <div class="bg-gray-50 rounded-lg p-4">
                    {#if Array.isArray(questionData.answer.value)}
                      <div class="flex flex-wrap gap-2">
                        {#each questionData.answer.value as value}
                          <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                            {value}
                          </span>
                        {/each}
                      </div>
                    {:else}
                      <div class="text-gray-800 font-medium">
                        {questionData.answer.value}
                      </div>
                    {/if}
                    <div class="text-xs text-gray-400 mt-2">
                      回答时间: {questionData.answer.timestamp.toLocaleString('zh-CN')}
                    </div>
                  </div>
                </div>
              {:else}
                <div class="mt-3">
                  <div class="text-sm text-gray-500">状态:</div>
                  <div class="text-gray-400 italic">未提供答案</div>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  @import 'tailwindcss';
  
  .report-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1rem;
  }
  
  @media print {
    button {
      display: none !important;
    }
    
    .report-container {
      padding: 0;
    }
    
    .bg-white {
      box-shadow: none !important;
    }
  }
</style>
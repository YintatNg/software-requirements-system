<script lang="ts">
  import type { Question } from '$lib/types/questionnaire';
  import { questionnaireStore } from '$lib/stores/questionnaire';
  
  export let question: Question;
  export let answer: any = null;
  
  $: localValue = answer?.value ?? (question.type === 'checkbox' ? [] : '');
  $: isSkipped = answer?.skipped || false;
  $: isRequired = question.isRequired;
  $: isEmpty = !isSkipped && !isValidAnswer(localValue, question);
  $: showRequiredWarning = isRequired && isEmpty;
  
  // 验证答案是否有效
  const isValidAnswer = (value: any, _question: Question): boolean => {
    if (value === null || value === undefined || value === '') {
      return false;
    }
    
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    
    return true;
  };
  
  const handleChange = (value: any) => {
    questionnaireStore.setAnswer(question.id, value);
  };
  
  const handleSkip = () => {
    if (!question.isRequired) {
      questionnaireStore.skipQuestion(question.id);
    }
  };
</script>

<div class="bg-white rounded-lg shadow p-6 mb-6 {showRequiredWarning ? 'border-2 border-red-300' : ''}">
  <div class="flex justify-between items-start mb-4">
    <div>
      <h3 class="text-lg font-semibold text-gray-800 mb-2">
        {question.text}
        {#if question.isRequired}
          <span class="text-red-500 ml-1">*</span>
        {/if}
      </h3>
      {#if question.helpText}
        <p class="text-sm text-gray-500">{question.helpText}</p>
      {/if}
      
      <!-- 必填提示 -->
      {#if showRequiredWarning}
        <div class="mt-2 text-sm text-red-600 flex items-center">
          <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
          </svg>
          这个问题是必填的
        </div>
      {/if}
    </div>
    
    {#if !question.isRequired && !isSkipped}
      <button
        on:click={handleSkip}
        class="px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
      >
        跳过
      </button>
    {/if}
  </div>
  
  {#if isSkipped}
    <div class="bg-yellow-50 border border-yellow-200 rounded p-4">
      <div class="flex items-center">
        <svg class="w-5 h-5 text-yellow-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
        </svg>
        <span class="text-yellow-800">此问题已被跳过</span>
      </div>
    </div>
  {:else}
    <div>
      {#if question.type === 'text'}
        <input
          type="text"
          bind:value={localValue}
          on:input={() => handleChange(localValue)}
          placeholder={question.placeholder || '请输入...'}
          class="w-full p-2 border rounded {showRequiredWarning ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'focus:ring-blue-500 focus:border-blue-500'}"
        />
      
      {:else if question.type === 'number'}
        <input
          type="number"
          bind:value={localValue}
          on:input={() => handleChange(localValue)}
          placeholder={question.placeholder || '请输入数字...'}
          class="w-full p-2 border rounded {showRequiredWarning ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'focus:ring-blue-500 focus:border-blue-500'}"
          min={question.validation?.min}
          max={question.validation?.max}
        />
      
      {:else if question.type === 'textarea'}
        <textarea
          bind:value={localValue}
          on:input={() => handleChange(localValue)}
          placeholder={question.placeholder || '请输入...'}
          rows="4"
          class="w-full p-2 border rounded {showRequiredWarning ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'focus:ring-blue-500 focus:border-blue-500'}"
        ></textarea>
      
      {:else if question.type === 'select'}
        <select
          bind:value={localValue}
          on:change={() => handleChange(localValue)}
          class="w-full p-2 border rounded {showRequiredWarning ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'focus:ring-blue-500 focus:border-blue-500'}"
        >
          <option value="">请选择...</option>
          {#each (question.options || []) as option}
            <option value={option.id}>{option.label}</option>
          {/each}
        </select>
      
      {:else if question.type === 'radio'}
        <div class="space-y-2">
          {#each (question.options || []) as option}
            <label class="flex items-center">
              <input
                type="radio"
                name={question.id}
                value={option.id}
                checked={localValue === option.id}
                on:change={() => handleChange(option.id)}
                class="mr-2 {showRequiredWarning ? 'text-red-500' : 'text-blue-500'}"
              />
              {option.label}
            </label>
          {/each}
        </div>
      
      {:else if question.type === 'checkbox'}
        <div class="space-y-2">
          {#each (question.options || []) as option}
            <label class="flex items-center">
              <input
                type="checkbox"
                value={option.id}
                checked={(localValue || []).includes(option.id)}
                on:change={() => {
                  const newValue = (localValue || []).includes(option.id)
                    ? (localValue || []).filter((v: string) => v !== option.id)
                    : [...(localValue || []), option.id];
                  handleChange(newValue);
                }}
                class="mr-2 {showRequiredWarning ? 'text-red-500' : 'text-blue-500'}"
              />
              {option.label}
            </label>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</div>
<script lang="ts">
  import type { Question } from '$lib/types/questionnaire';
  
  export let question: Question;
  export let value: any = '';
  
  const handleChange = (e: Event) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    value = target.value;
  };
</script>

<div class="mb-6">
  <h3 class="text-lg font-semibold mb-2">
    {question.text}
    {#if question.isRequired}
      <span class="text-red-500">*</span>
    {/if}
  </h3>
  
  {#if question.type === 'text'}
    <input
      type="text"
      value={value}
      on:input={handleChange}
      class="w-full p-2 border rounded"
      placeholder="请输入..."
    />
  {:else if question.type === 'select'}
    <select
      value={value}
      on:change={handleChange}
      class="w-full p-2 border rounded"
    >
      <option value="">请选择...</option>
      {#each question.options as option}
        <option value={option.id}>{option.label}</option>
      {/each}
    </select>
  {:else if question.type === 'textarea'}
    <textarea
      value={value}
      on:input={handleChange}
      class="w-full p-2 border rounded"
      rows="3"
    ></textarea>
  {/if}
</div>
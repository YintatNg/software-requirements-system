import * as echarts from 'echarts';
import type { ECharts, EChartsOption } from 'echarts';
import type { Report } from '$lib/types/questionnaire';

export function createCompletionChart(domId: string, report: Report): ECharts | null {
  const chartDom = document.getElementById(domId);
  if (!chartDom) return null;
  
  const chart = echarts.init(chartDom);
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      data: ['已回答', '已跳过', '未回答']
    },
    series: [
      {
        name: '问题完成情况',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { 
            value: report.answeredQuestions, 
            name: '已回答',
            itemStyle: { color: '#10b981' }
          },
          { 
            value: report.skippedQuestions, 
            name: '已跳过',
            itemStyle: { color: '#f59e0b' }
          },
          { 
            value: report.totalQuestions - report.answeredQuestions - report.skippedQuestions, 
            name: '未回答',
            itemStyle: { color: '#6b7280' }
          }
        ]
      }
    ]
  };
  
  chart.setOption(option);
  return chart;
}

export function createSectionChart(domId: string, report: Report): ECharts | null {
  const chartDom = document.getElementById(domId);
  if (!chartDom) return null;
  
  const chart = echarts.init(chartDom);
  
  const sectionData = report.sections.map(section => {
    const answeredCount = section.questions.filter(q => 
      q.answer && !q.answer.skipped && q.answer.value
    ).length;
    return {
      name: section.section.title,
      value: answeredCount,
      total: section.questions.length,
      percentage: Math.round((answeredCount / section.questions.length) * 100)
    };
  });
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: (params: any) => {
        if (!Array.isArray(params) || params.length === 0) return '';
        const data = params[0];
        return `${data.name}<br/>
        完成: ${data.data.value}/${data.data.total} 题<br/>
        进度: ${data.data.percentage}%`;
      }
    },
    xAxis: {
      type: 'category',
      data: sectionData.map(s => s.name),
      axisLabel: {
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '完成率',
        type: 'bar',
        data: sectionData.map(s => ({
          value: s.percentage,
          total: s.total,
          percentage: s.percentage,
          itemStyle: {
            color: s.percentage === 100 ? '#10b981' : 
                   s.percentage >= 50 ? '#3b82f6' : 
                   s.percentage > 0 ? '#f59e0b' : '#ef4444'
          }
        })),
        label: {
          show: true,
          position: 'top',
          formatter: (params: any) => `${params.data.percentage}%`
        }
      }
    ]
  };
  
  chart.setOption(option);
  return chart;
}
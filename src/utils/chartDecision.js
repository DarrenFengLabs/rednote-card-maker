const VALID_CHART_TYPES = ['bar', 'pie', 'donut'];

/**
 * 校验图表数据结构合法性。
 */
export function validateChartData(chart) {
  if (!chart || typeof chart !== 'object') return false;
  if (!VALID_CHART_TYPES.includes(chart.type)) return false;
  if (!Array.isArray(chart.data) || chart.data.length === 0) return false;
  return chart.data.every(
    (item) =>
      typeof item.label === 'string' &&
      item.label.length > 0 &&
      typeof item.value === 'number' &&
      !isNaN(item.value)
  );
}

/**
 * 对完整的 cards 数组应用图表预算限制，超出预算的卡片 chart 置 null。
 */
export function enforceChartBudget(cards) {
  const budget = Math.floor(cards.length * 0.4);
  let chartCount = 0;
  return cards.map((card) => {
    if (card.chart && validateChartData(card.chart)) {
      if (chartCount < budget) {
        chartCount++;
        return card;
      }
      return { ...card, chart: null };
    }
    return { ...card, chart: null };
  });
}

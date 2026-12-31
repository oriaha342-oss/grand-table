import { SCORECARD } from '../data/scorecard.js';

const seconds = (from, to) => (from !== null && to !== null ? String(Math.round((to - from) / 1000)) : '');

export function computeMetrics(data) {
  return {
    secondsToApproval: seconds(data.branchAt, data.approvedAt),
    secondsToSushi: seconds(data.dishesAt, data.sushiAt),
    addedRecommendation: data.rec.shownAt === null ? '' : data.rec.decision === 'added' ? 'TRUE' : 'FALSE',
    backs: String(data.backs),
    secondsToDecision: seconds(data.rec.shownAt, data.rec.firstDecisionAt),
  };
}

export const scorecardValues = (metrics) => SCORECARD.map(({ metric }) => (metric ? metrics[metric] : ''));
export const toClipboardText = (values) => values.join('\n');

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

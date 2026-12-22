import fs from 'fs';
import path from 'path';

const summaryFile = '_contents/yt-factory/summary.json';

const invalidField = (field: string, reason: string): never => {
  throw new Error(`${summaryFile} の ${field}: ${reason}`);
};

const asObject = (value: unknown): Record<string, unknown> | undefined =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;

const readText = (value: unknown, field: string): string => {
  if (typeof value !== 'string' || !value.trim()) {
    return invalidField(field, '空でない文字列を指定してください。');
  }
  return value;
};

export const loadYtFactorySummary = () => {
  let json: string;
  try {
    json = fs.readFileSync(path.join(process.cwd(), summaryFile), 'utf8');
  } catch {
    return invalidField('ファイル', '読み込めませんでした。');
  }

  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return invalidField('JSON', '形式が正しくありません。');
  }

  const summary = asObject(raw);
  if (summary?.schemaVersion !== 1) {
    return invalidField('schemaVersion', '1を指定してください。');
  }
  if (!Array.isArray(summary.metrics) || !summary.metrics.length) {
    return invalidField('metrics', '項目を1件以上指定してください。');
  }
  const metrics = summary.metrics.map((item: unknown, index) => {
    const metric = asObject(item);
    return {
      label: readText(metric?.label, `metrics[${index}].label`),
      display: readText(metric?.display, `metrics[${index}].display`),
    };
  });

  const dateField = 'meta.videosFetchedAt';
  const timestamp = readText(asObject(summary.meta)?.videosFetchedAt, dateField).trim();
  const isoDate = timestamp.match(/^\d{4}-\d{2}-\d{2}(?=T|$)/)?.[0];
  const calendarDate = new Date(`${isoDate}T00:00:00Z`);
  if (!isoDate || Number.isNaN(calendarDate.getTime()) || !calendarDate.toISOString().startsWith(isoDate)) {
    return invalidField(dateField, '有効な日付を指定してください。');
  }
  if (timestamp !== isoDate && !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(timestamp)) {
    return invalidField(dateField, '時刻にはタイムゾーンを指定してください。');
  }
  const videosFetchedAt = new Date(timestamp);
  if (Number.isNaN(videosFetchedAt.getTime())) {
    return invalidField(dateField, '有効な日付を指定してください。');
  }

  const diagrams = asObject(summary.diagrams);
  const architectureMermaid = readText(asObject(diagrams?.architecture)?.mermaid, 'diagrams.architecture.mermaid');
  const videoLongFlow = readText(asObject(diagrams?.videoLongFlow)?.mermaid, 'diagrams.videoLongFlow.mermaid');
  const videoLong = Array.isArray(summary.workflows)
    ? summary.workflows.map(asObject).find((workflow) => workflow?.id === 'video-long')
    : undefined;
  const steps = videoLong?.steps;
  if (typeof steps !== 'number' || !Number.isFinite(steps)) {
    return invalidField('workflows[id=video-long].steps', '数値を指定してください。');
  }

  return { metrics, videosFetchedAt, architectureMermaid, videoLongFlow, steps };
};

const tableCell = (value: string) =>
  value.replace(/[\r\n]+/g, ' ').replace(/\|/g, '\\|').trim();

export const expandYtFactoryPlaceholders = (content: string, summary = loadYtFactorySummary()) => {
  const { metrics, videosFetchedAt, videoLongFlow, steps } = summary;
  const metricsTable = [
    '| 項目 | 規模 |',
    '|---|---|',
    ...metrics.map(({ label, display }) => `| ${tableCell(label)} | ${tableCell(display)} |`),
  ].join('\n');
  const asOf = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long', timeZone: 'Asia/Tokyo' }).format(videosFetchedAt);
  const fence = '`'.repeat(Math.max(2, ...(videoLongFlow.match(/`+/g) ?? []).map((run) => run.length)) + 1);

  const expanded = content
    .replaceAll('{{ytFactory.metricsTable}}', () => metricsTable)
    .replaceAll('{{ytFactory.asOf}}', () => asOf)
    .replaceAll('{{ytFactory.videoLongFlow}}', () => `${fence}mermaid 長尺動画の全${steps}工程を見る\n${videoLongFlow}\n${fence}`);
  const unresolved = expanded.match(/\{\{ytFactory\.[^}\r\n]*(?:\}\})?/);
  if (unresolved) {
    return invalidField(unresolved[0], 'プレースホルダーを展開できませんでした。');
  }
  return expanded;
};

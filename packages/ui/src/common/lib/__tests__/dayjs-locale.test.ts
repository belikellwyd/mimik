import { i18n } from '@mimik/core/env';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDayjsLocale } from '../dayjs-locale';
import { formatDateTime } from '../format-date-time';
import { formatRelativeTime } from '../format-relative-time';

function useLocale(locale: string) {
  vi.spyOn(i18n, 't').mockImplementation((key: string) => (key === 'meta.locale' ? locale : key));
}

describe('Latvian Day.js locale', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('resolves the active Latvian application locale', () => {
    useLocale('lv-LV');

    expect(getDayjsLocale()).toBe('lv');
  });

  it('localizes history dates and relative timestamps', () => {
    useLocale('lv');
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-13T12:00:00Z'));

    expect(formatDateTime(new Date('2026-12-13T10:00:00Z').getTime())).toContain('dec');
    expect(formatRelativeTime(new Date('2026-12-13T10:00:00Z').getTime())).toBe('pirms 2 stundām');
  });
});

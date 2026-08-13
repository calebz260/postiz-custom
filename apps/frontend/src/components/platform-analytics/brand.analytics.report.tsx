'use client';

import { FC, useCallback, useState } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Select } from '@gitroom/react/form/select';
import { LoadingComponent } from '@gitroom/frontend/components/layout/loading';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import {
  AnalyticsCard,
  AnalyticsDataItem,
  computeAnalyticsTotal,
} from '@gitroom/frontend/components/platform-analytics/render.analytics';

const dateOptions = [
  { key: 7, value: '7 days' },
  { key: 30, value: '30 days' },
  { key: 90, value: '90 days' },
];

// Basic analytics report: reuses the exact same per-post analytics call and
// card rendering as the single-integration analytics page, just rolled up
// across every published post in a brand/campaign — no new pipeline.
export const BrandAnalyticsReport: FC<{
  brandId?: string;
  campaignId?: string;
  pillarId?: string;
}> = ({ brandId, campaignId, pillarId }) => {
  const [date, setDate] = useState(7);
  const fetch = useFetch();
  const t = useT();

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (brandId) params.set('brandId', brandId);
    if (campaignId) params.set('campaignId', campaignId);
    if (pillarId) params.set('pillarId', pillarId);
    params.set('date', String(date));
    return (await fetch(`/analytics/report?${params.toString()}`)).json();
  }, [brandId, campaignId, pillarId, date]);

  const { data, isLoading } = useSWR(
    `analytics-report-${brandId}-${campaignId}-${pillarId}-${date}`,
    load,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateIfStale: false,
      revalidateOnMount: true,
      refreshWhenHidden: false,
      refreshWhenOffline: false,
    }
  );

  if (!brandId && !campaignId && !pillarId) {
    return null;
  }

  return (
    <div className="flex flex-col gap-[16px]">
      <div className="flex justify-between items-center">
        <div className="text-[16px] font-[600]">
          {t('analytics_report', 'Analytics Report')}
        </div>
        <Select
          label=""
          name="date"
          disableForm={true}
          value={date}
          onChange={(e) => setDate(+e.target.value)}
        >
          {dateOptions.map((o) => (
            <option key={o.key} value={o.key}>
              {o.value}
            </option>
          ))}
        </Select>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-[32px]">
          <LoadingComponent />
        </div>
      ) : !data?.length ? (
        <div className="text-customColor18 text-[14px]">
          {t(
            'no_published_posts_yet',
            'No published posts yet — analytics will show up here once something goes live.'
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[16px]">
          {data.map((item: AnalyticsDataItem, index: number) => (
            <AnalyticsCard
              key={`report-${index}`}
              item={item}
              total={computeAnalyticsTotal(item)}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  );
};

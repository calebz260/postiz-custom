'use client';

import { FC, useCallback, useMemo, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { CreateCampaignDto } from '@gitroom/nestjs-libraries/dtos/campaigns/create.campaign.dto';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Button } from '@gitroom/react/form/button';
import { Input } from '@gitroom/react/form/input';
import { Textarea } from '@gitroom/react/form/textarea';
import { Select } from '@gitroom/react/form/select';
import { useModals } from '@gitroom/frontend/components/layout/new-modal';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useCampaignsList } from '@gitroom/frontend/components/campaigns/helpers/use.campaigns.list';
import { useBrandsList } from '@gitroom/frontend/components/brands/helpers/use.brands.list';
import { useCampaignPublishingStatus } from '@gitroom/frontend/components/campaigns/helpers/use.campaign.publishing.status';
import { BrandAnalyticsReport } from '@gitroom/frontend/components/platform-analytics/brand.analytics.report';
import { useIntegrationList } from '@gitroom/frontend/components/launches/helpers/use.integration.list';
import { Calendar } from '@gitroom/frontend/components/launches/calendar';
import { CalendarWeekProvider } from '@gitroom/frontend/components/launches/calendar.context';
import { DNDProvider } from '@gitroom/frontend/components/launches/helpers/dnd.provider';
import { orderBy } from 'lodash';

const statuses = ['PLANNING', 'ACTIVE', 'COMPLETED', 'ARCHIVED'] as const;

export const CampaignsComponent = () => {
  const { data, mutate, isLoading } = useCampaignsList();
  const { data: brands } = useBrandsList();
  const modal = useModals();
  const t = useT();

  const openModal = useCallback(
    (campaign?: any) => {
      modal.openModal({
        title: campaign
          ? t('edit_campaign', 'Edit Campaign')
          : t('new_campaign', 'New Campaign'),
        children: (close) => (
          <CampaignModal
            campaign={campaign}
            brands={brands || []}
            close={close}
            mutate={mutate}
          />
        ),
      });
    },
    [mutate, brands]
  );

  const openReport = useCallback((campaign: any) => {
    modal.openModal({
      title: campaign.name,
      size: '80%',
      children: () => <CampaignReport campaign={campaign} />,
    });
  }, []);

  if (isLoading) {
    return null;
  }

  return (
    <div className="flex flex-col gap-[20px] p-[20px] text-textColor">
      <div className="flex justify-between items-center">
        <div className="text-[20px] font-[600]">
          {t('campaigns', 'Campaigns')}
        </div>
        <Button onClick={() => openModal()}>
          {t('new_campaign', 'New Campaign')}
        </Button>
      </div>
      {!data?.length ? (
        <div className="text-customColor18 text-[14px]">
          {t(
            'no_campaigns_yet',
            'No campaigns yet — group posts under a campaign to plan and track them together.'
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-[16px]">
          {data.map((campaign: any) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onEdit={() => openModal(campaign)}
              onReport={() => openReport(campaign)}
              mutate={mutate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const statusColors: Record<string, string> = {
  PLANNING: 'bg-btnSimple text-customColor18',
  ACTIVE: 'bg-[#1B6FC9]/20 text-[#1B6FC9]',
  COMPLETED: 'bg-[#32d583]/20 text-[#32d583]',
  ARCHIVED: 'bg-btnSimple text-customColor18',
};

const CampaignCard: FC<{
  campaign: any;
  onEdit: () => void;
  onReport: () => void;
  mutate: () => any;
}> = ({ campaign, onEdit, onReport, mutate }) => {
  const fetch = useFetch();
  const t = useT();
  const toaster = useToaster();

  const remove = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      const confirmed = await deleteDialog(
        t(
          'confirm_delete_campaign',
          'Are you sure you want to delete this campaign?'
        )
      );
      if (!confirmed) {
        return;
      }
      const response = await fetch(`/campaigns/${campaign.id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        toaster.show(
          t('failed_to_delete_campaign', 'Failed to delete campaign'),
          'warning'
        );
        return;
      }
      toaster.show(
        t('campaign_deleted', 'Campaign deleted successfully'),
        'success'
      );
      mutate();
    },
    [campaign, mutate]
  );

  return (
    <div
      onClick={onEdit}
      className="cursor-pointer bg-newBgColorInner border border-newTableBorder rounded-[12px] p-[16px] flex flex-col gap-[8px] hover:border-[#1B6FC9]/50 transition-colors"
    >
      <div className="flex justify-between items-start gap-[8px]">
        <div className="text-[15px] font-[600] flex-1 min-w-0">
          {campaign.name}
        </div>
        <div
          className={`text-[11px] font-[600] px-[8px] py-[2px] rounded-[6px] shrink-0 ${
            statusColors[campaign.status] || ''
          }`}
        >
          {campaign.status}
        </div>
      </div>
      {campaign.brand?.name && (
        <div className="text-[12px] text-customColor18">
          {campaign.brand.name}
        </div>
      )}
      {campaign.goal && (
        <div className="text-[13px] text-customColor18 line-clamp-2">
          {campaign.goal}
        </div>
      )}
      <div className="flex justify-between items-center mt-[4px]">
        <Button
          onClick={(e: any) => {
            e.stopPropagation();
            onReport();
          }}
          className="!h-[32px] !text-[12px]"
        >
          {t('view_report', 'View Report')}
        </Button>
        <div
          onClick={remove}
          className="text-red-500 text-[13px] font-[600] shrink-0"
        >
          {t('delete', 'Delete')}
        </div>
      </div>
    </div>
  );
};

const CampaignReport: FC<{ campaign: any }> = ({ campaign }) => {
  const { data: status, isLoading } = useCampaignPublishingStatus(
    campaign.id
  );
  const { data: integrations } = useIntegrationList();
  const t = useT();

  const sortedIntegrations = useMemo(
    () => orderBy(integrations, ['type', 'disabled', 'identifier']),
    [integrations]
  );

  return (
    <div className="flex flex-col gap-[24px]">
      <div>
        <div className="text-[16px] font-[600] mb-[8px]">
          {t('publishing_status', 'Publishing Status')}
        </div>
        {isLoading ? null : (
          <div className="flex gap-[12px] flex-wrap">
            {Object.entries(status?.summary || {}).map(([state, count]) => (
              <div
                key={state}
                className="bg-newBgColorInner border border-newTableBorder rounded-[8px] px-[16px] py-[10px] flex flex-col items-center min-w-[90px]"
              >
                <div className="text-[24px] font-[700]">{count as number}</div>
                <div className="text-[12px] text-customColor18">{state}</div>
              </div>
            ))}
            {!Object.keys(status?.summary || {}).length && (
              <div className="text-customColor18 text-[14px]">
                {t('no_posts_yet', 'No posts in this campaign yet.')}
              </div>
            )}
          </div>
        )}
      </div>
      <div>
        <div className="text-[16px] font-[600] mb-[8px]">
          {t('calendar', 'Calendar')}
        </div>
        {/* Reuses the exact same calendar the /launches page renders, just
            scoped to this campaign's posts via CalendarWeekProvider's
            campaignId prop — the default calendar is untouched since it
            never passes one. Needs an explicit height here: outside
            /launches the calendar has no full-page flex column to fill. */}
        <div className="h-[600px] flex flex-col bg-newBgColorInner border border-newTableBorder rounded-[8px] overflow-hidden p-[12px]">
          <DNDProvider>
            <CalendarWeekProvider
              integrations={sortedIntegrations}
              campaignId={campaign.id}
            >
              <div className="flex-1 flex">
                <Calendar />
              </div>
            </CalendarWeekProvider>
          </DNDProvider>
        </div>
      </div>
      <BrandAnalyticsReport campaignId={campaign.id} />
    </div>
  );
};

const CampaignModal: FC<{
  campaign?: any;
  brands: any[];
  close: () => void;
  mutate: () => any;
}> = ({ campaign, brands, close, mutate }) => {
  const fetch = useFetch();
  const t = useT();
  const toaster = useToaster();
  const resolver = useMemo(() => classValidatorResolver(CreateCampaignDto), []);
  const form = useForm({
    resolver,
    values: {
      name: campaign?.name || '',
      brandId: campaign?.brandId || '',
      goal: campaign?.goal || '',
      startDate: campaign?.startDate?.slice(0, 10) || '',
      endDate: campaign?.endDate?.slice(0, 10) || '',
      status: campaign?.status || 'PLANNING',
    },
    mode: 'onChange',
  });

  const submit = useCallback(
    async (values: any) => {
      const response = await fetch(
        campaign ? `/campaigns/${campaign.id}` : '/campaigns',
        {
          method: campaign ? 'PUT' : 'POST',
          body: JSON.stringify(values),
        }
      );
      if (!response.ok) {
        toaster.show(
          t('failed_to_save_campaign', 'Failed to save campaign'),
          'warning'
        );
        return;
      }
      toaster.show(
        campaign
          ? t('campaign_updated', 'Campaign updated')
          : t('campaign_created', 'Campaign created'),
        'success'
      );
      await mutate();
      close();
    },
    [campaign]
  );

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(submit)}
        className="flex flex-col gap-[16px] w-[440px]"
      >
        <Input label={t('campaign_name', 'Name')} name="name" />
        <Select label={t('brand', 'Brand')} name="brandId">
          <option value="">{t('select_a_brand', 'Select a brand')}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </Select>
        <Textarea label={t('goal', 'Goal')} name="goal" />
        <div className="flex gap-[12px]">
          <Input
            label={t('start_date', 'Start Date')}
            name="startDate"
            type="date"
          />
          <Input
            label={t('end_date', 'End Date')}
            name="endDate"
            type="date"
          />
        </div>
        {campaign && (
          <Select label={t('status', 'Status')} name="status">
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        )}
        <Button type="submit">{t('save', 'Save')}</Button>
      </form>
    </FormProvider>
  );
};

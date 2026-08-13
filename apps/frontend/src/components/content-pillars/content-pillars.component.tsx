'use client';

import { FC, useCallback, useState } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Input } from '@gitroom/react/form/input';
import { ColorPicker } from '@gitroom/react/form/color.picker';
import { Button } from '@gitroom/react/form/button';
import { useModals } from '@gitroom/frontend/components/layout/new-modal';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useContentPillarsList } from '@gitroom/frontend/components/content-pillars/helpers/use.content-pillars.list';
import { BrandAnalyticsReport } from '@gitroom/frontend/components/platform-analytics/brand.analytics.report';

export const ContentPillarsComponent = () => {
  const { data, mutate, isLoading } = useContentPillarsList();
  const modal = useModals();
  const t = useT();

  const openModal = useCallback(
    (pillar?: any) => {
      modal.openModal({
        title: pillar
          ? t('edit_content_pillar', 'Edit Content Pillar')
          : t('new_content_pillar', 'New Content Pillar'),
        children: (close) => (
          <PillarModal pillar={pillar} close={close} mutate={mutate} />
        ),
      });
    },
    [mutate]
  );

  const openReport = useCallback((pillar: any) => {
    modal.openModal({
      title: pillar.name,
      size: '80%',
      children: () => <BrandAnalyticsReport pillarId={pillar.id} />,
    });
  }, []);

  if (isLoading) {
    return null;
  }

  return (
    <div className="flex flex-col gap-[20px] p-[20px] text-textColor">
      <div className="flex justify-between items-center">
        <div className="text-[20px] font-[600]">
          {t('content_pillars', 'Content Pillars')}
        </div>
        <Button onClick={() => openModal()}>
          {t('new_content_pillar', 'New Content Pillar')}
        </Button>
      </div>
      {!data?.length ? (
        <div className="text-customColor18 text-[14px]">
          {t(
            'no_pillars_yet',
            'No content pillars yet — pillars are the recurring themes your content strategy is built around.'
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-[8px]">
          {data.map((pillar: any) => (
            <div
              key={pillar.id}
              onClick={() => openModal(pillar)}
              className="cursor-pointer bg-newBgColorInner border border-newTableBorder rounded-[8px] p-[12px] flex items-center gap-[12px] hover:border-[#1B6FC9]/50 transition-colors"
            >
              <div
                className="w-[16px] h-[16px] rounded-full shrink-0"
                style={{ backgroundColor: pillar.color }}
              />
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-[600] truncate">
                  {pillar.name}
                </div>
                {pillar.description && (
                  <div className="text-[12px] text-customColor18 truncate">
                    {pillar.description}
                  </div>
                )}
              </div>
              <Button
                onClick={(e: any) => {
                  e.stopPropagation();
                  openReport(pillar);
                }}
                className="!h-[32px] !text-[12px] shrink-0"
              >
                {t('view_report', 'View Report')}
              </Button>
              <Remove pillar={pillar} mutate={mutate} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Remove: FC<{ pillar: any; mutate: () => any }> = ({
  pillar,
  mutate,
}) => {
  const fetch = useFetch();
  const t = useT();
  const toaster = useToaster();
  const remove = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      const confirmed = await deleteDialog(
        t(
          'confirm_delete_pillar',
          'Are you sure you want to delete this content pillar?'
        )
      );
      if (!confirmed) {
        return;
      }
      const response = await fetch(`/content-pillars/${pillar.id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        toaster.show(
          t('failed_to_delete_pillar', 'Failed to delete content pillar'),
          'warning'
        );
        return;
      }
      toaster.show(
        t('pillar_deleted', 'Content pillar deleted successfully'),
        'success'
      );
      mutate();
    },
    [pillar, mutate]
  );
  return (
    <div onClick={remove} className="text-red-500 text-[13px] font-[600] shrink-0">
      {t('delete', 'Delete')}
    </div>
  );
};

const PillarModal: FC<{
  pillar?: any;
  close: () => void;
  mutate: () => any;
}> = ({ pillar, close, mutate }) => {
  const fetch = useFetch();
  const t = useT();
  const toaster = useToaster();
  const [name, setName] = useState<string>(pillar?.name || '');
  const [color, setColor] = useState<string>(pillar?.color || '#1B6FC9');
  const [description, setDescription] = useState<string>(
    pillar?.description || ''
  );

  const save = useCallback(async () => {
    const response = await fetch(
      pillar ? `/content-pillars/${pillar.id}` : '/content-pillars',
      {
        method: pillar ? 'PUT' : 'POST',
        body: JSON.stringify({
          name,
          color,
          description,
          brandId: pillar?.brandId,
        }),
      }
    );
    if (!response.ok) {
      toaster.show(
        t('failed_to_save_pillar', 'Failed to save content pillar'),
        'warning'
      );
      return;
    }
    toaster.show(
      pillar
        ? t('pillar_updated', 'Content pillar updated')
        : t('pillar_created', 'Content pillar created'),
      'success'
    );
    await mutate();
    close();
  }, [name, color, description, pillar]);

  return (
    <div className="flex flex-col gap-[16px] w-[380px]">
      <Input
        name="name"
        disableForm={true}
        label={t('pillar_name', 'Name')}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Input
        name="description"
        disableForm={true}
        label={t('description', 'Description')}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <ColorPicker
        onChange={(e) => setColor(e.target.value)}
        label={t('pillar_color', 'Color')}
        name="color"
        value={color}
        enabled={true}
        canBeCancelled={false}
      />
      <Button onClick={save}>{t('save', 'Save')}</Button>
    </div>
  );
};

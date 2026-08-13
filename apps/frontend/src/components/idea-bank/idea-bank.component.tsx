'use client';

import { FC, useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { CreateContentIdeaDto } from '@gitroom/nestjs-libraries/dtos/content-ideas/create.content-idea.dto';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Button } from '@gitroom/react/form/button';
import { Input } from '@gitroom/react/form/input';
import { Textarea } from '@gitroom/react/form/textarea';
import { Select } from '@gitroom/react/form/select';
import { useModals } from '@gitroom/frontend/components/layout/new-modal';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useContentIdeasList } from '@gitroom/frontend/components/idea-bank/helpers/use.content-ideas.list';
import { useBrandsList } from '@gitroom/frontend/components/brands/helpers/use.brands.list';
import { useContentPillarsList } from '@gitroom/frontend/components/content-pillars/helpers/use.content-pillars.list';
import { useCampaignsList } from '@gitroom/frontend/components/campaigns/helpers/use.campaigns.list';
import { showMediaBox } from '@gitroom/frontend/components/media/media.component';
import SafeImage from '@gitroom/react/helpers/safe.image';

const statuses = ['IDEA', 'IN_PROGRESS', 'CONVERTED', 'ARCHIVED'] as const;

export const IdeaBankComponent = () => {
  const [brandFilter, setBrandFilter] = useState('');
  const [pillarFilter, setPillarFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data: brands } = useBrandsList();
  const { data: pillars } = useContentPillarsList();
  const { data: campaigns } = useCampaignsList();
  const { data: ideas, mutate, isLoading } = useContentIdeasList({
    brandId: brandFilter || undefined,
    pillarId: pillarFilter || undefined,
    status: statusFilter || undefined,
  });

  const modal = useModals();
  const t = useT();

  const openModal = useCallback(
    (idea?: any) => {
      modal.openModal({
        title: idea
          ? t('edit_content_idea', 'Edit Content Idea')
          : t('new_content_idea', 'New Content Idea'),
        children: (close) => (
          <IdeaModal
            idea={idea}
            brands={brands || []}
            pillars={pillars || []}
            campaigns={campaigns || []}
            close={close}
            mutate={mutate}
          />
        ),
      });
    },
    [mutate, brands, pillars, campaigns]
  );

  if (isLoading) {
    return null;
  }

  return (
    <div className="flex flex-col gap-[20px] p-[20px] text-textColor">
      <div className="flex justify-between items-center flex-wrap gap-[12px]">
        <div className="text-[20px] font-[600]">
          {t('idea_bank', 'Idea Bank')}
        </div>
        <Button onClick={() => openModal()}>
          {t('new_idea', 'New Idea')}
        </Button>
      </div>
      <div className="flex gap-[12px] flex-wrap">
        <select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="h-[38px] bg-newBgColorInner px-[12px] outline-none border-newTableBorder border rounded-[8px] text-[13px]"
        >
          <option value="">{t('all_brands', 'All Brands')}</option>
          {(brands || []).map((b: any) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          value={pillarFilter}
          onChange={(e) => setPillarFilter(e.target.value)}
          className="h-[38px] bg-newBgColorInner px-[12px] outline-none border-newTableBorder border rounded-[8px] text-[13px]"
        >
          <option value="">{t('all_pillars', 'All Pillars')}</option>
          {(pillars || []).map((p: any) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-[38px] bg-newBgColorInner px-[12px] outline-none border-newTableBorder border rounded-[8px] text-[13px]"
        >
          <option value="">{t('all_statuses', 'All Statuses')}</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      {!ideas?.length ? (
        <div className="text-customColor18 text-[14px]">
          {t(
            'no_ideas_yet',
            'No content ideas yet — capture your next post ideas here before drafting them.'
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-[16px]">
          {ideas.map((idea: any) => (
            <IdeaCard
              key={idea.id}
              idea={idea}
              onEdit={() => openModal(idea)}
              mutate={mutate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const statusColors: Record<string, string> = {
  IDEA: 'bg-btnSimple text-customColor18',
  IN_PROGRESS: 'bg-[#1B6FC9]/20 text-[#1B6FC9]',
  CONVERTED: 'bg-[#32d583]/20 text-[#32d583]',
  ARCHIVED: 'bg-btnSimple text-customColor18',
};

const IdeaCard: FC<{ idea: any; onEdit: () => void; mutate: () => any }> = ({
  idea,
  onEdit,
  mutate,
}) => {
  const fetch = useFetch();
  const router = useRouter();
  const t = useT();
  const toaster = useToaster();

  const remove = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      const confirmed = await deleteDialog(
        t(
          'confirm_delete_idea',
          'Are you sure you want to delete this content idea?'
        )
      );
      if (!confirmed) {
        return;
      }
      const response = await fetch(`/content-ideas/${idea.id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        toaster.show(
          t('failed_to_delete_idea', 'Failed to delete idea'),
          'warning'
        );
        return;
      }
      toaster.show(t('idea_deleted', 'Idea deleted successfully'), 'success');
      mutate();
    },
    [idea, mutate]
  );

  const convertToDraft = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const params = new URLSearchParams();
      params.set('ideaId', idea.id);
      if (idea.brandId) {
        params.set('brandId', idea.brandId);
      }
      if (idea.campaignId) {
        params.set('campaignId', idea.campaignId);
      }
      router.push(`/launches?${params.toString()}`);
    },
    [idea, router]
  );

  return (
    <div
      onClick={onEdit}
      className="cursor-pointer bg-newBgColorInner border border-newTableBorder rounded-[12px] p-[16px] flex flex-col gap-[8px] hover:border-[#1B6FC9]/50 transition-colors"
    >
      <div className="flex justify-between items-start gap-[8px]">
        <div className="text-[15px] font-[600] flex-1 min-w-0">
          {idea.title}
        </div>
        <div
          className={`text-[11px] font-[600] px-[8px] py-[2px] rounded-[6px] shrink-0 ${
            statusColors[idea.status] || ''
          }`}
        >
          {idea.status}
        </div>
      </div>
      {idea.description && (
        <div className="text-[13px] text-customColor18 line-clamp-2">
          {idea.description}
        </div>
      )}
      <div className="flex gap-[8px] text-[12px] text-customColor18">
        {idea.brand?.name && <span>{idea.brand.name}</span>}
        {idea.pillar?.name && <span>· {idea.pillar.name}</span>}
      </div>
      <div className="flex justify-between items-center mt-[4px]">
        <Button
          onClick={convertToDraft}
          className="!h-[32px] !text-[12px]"
          disabled={idea.status === 'CONVERTED'}
        >
          {t('convert_to_draft', 'Convert to Draft')}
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

const IdeaModal: FC<{
  idea?: any;
  brands: any[];
  pillars: any[];
  campaigns: any[];
  close: () => void;
  mutate: () => any;
}> = ({ idea, brands, pillars, campaigns, close, mutate }) => {
  const fetch = useFetch();
  const t = useT();
  const toaster = useToaster();
  const resolver = useMemo(
    () => classValidatorResolver(CreateContentIdeaDto),
    []
  );
  const form = useForm({
    resolver,
    values: {
      title: idea?.title || '',
      description: idea?.description || '',
      brandId: idea?.brandId || '',
      pillarId: idea?.pillarId || '',
      campaignId: idea?.campaignId || '',
      status: idea?.status || 'IDEA',
    },
    mode: 'onChange',
  });

  const [referenceMedia, setReferenceMedia] = useState<
    Array<{ id: string; path: string }>
  >(idea?.referenceMedia || []);

  const addReference = useCallback(() => {
    showMediaBox((media: any) => {
      const picked = Array.isArray(media) ? media[0] : media;
      if (!picked) {
        return;
      }
      setReferenceMedia((prev) =>
        prev.find((m) => m.id === picked.id) ? prev : [...prev, picked]
      );
    });
  }, []);

  const removeReference = useCallback((id: string) => {
    setReferenceMedia((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const submit = useCallback(
    async (values: any) => {
      const response = await fetch(
        idea ? `/content-ideas/${idea.id}` : '/content-ideas',
        {
          method: idea ? 'PUT' : 'POST',
          body: JSON.stringify({
            ...values,
            brandId: values.brandId || undefined,
            pillarId: values.pillarId || undefined,
            campaignId: values.campaignId || undefined,
            referenceMediaIds: referenceMedia.map((m) => m.id),
          }),
        }
      );
      if (!response.ok) {
        toaster.show(
          t('failed_to_save_idea', 'Failed to save idea'),
          'warning'
        );
        return;
      }
      await mutate();
      toaster.show(
        idea
          ? t('idea_updated', 'Idea updated')
          : t('idea_created', 'Idea created'),
        'success'
      );
      close();
    },
    [idea, referenceMedia]
  );

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(submit)}
        className="flex flex-col gap-[16px] w-[440px]"
      >
        <Input label={t('idea_title', 'Title')} name="title" />
        <Textarea label={t('description', 'Description')} name="description" />
        <Select label={t('brand', 'Brand')} name="brandId">
          <option value="">{t('none', 'None')}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </Select>
        <Select label={t('content_pillar', 'Content Pillar')} name="pillarId">
          <option value="">{t('none', 'None')}</option>
          {pillars.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select label={t('campaign', 'Campaign')} name="campaignId">
          <option value="">{t('none', 'None')}</option>
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <div className="flex flex-col gap-[6px]">
          <div className="text-[14px]">
            {t('reference_assets', 'Reference Assets')}
          </div>
          <div className="flex gap-[8px] flex-wrap">
            {referenceMedia.map((media) => (
              <div
                key={media.id}
                className="relative w-[56px] h-[56px] rounded-[8px] overflow-hidden border border-newTableBorder"
              >
                <SafeImage
                  src={media.path}
                  alt=""
                  className="w-full h-full object-cover"
                />
                <div
                  onClick={() => removeReference(media.id)}
                  className="absolute top-0 right-0 bg-black/60 text-white text-[10px] px-[4px] cursor-pointer"
                >
                  {t('remove', 'Remove')}
                </div>
              </div>
            ))}
            <div
              onClick={addReference}
              className="w-[56px] h-[56px] rounded-[8px] border border-dashed border-newTableBorder flex items-center justify-center cursor-pointer text-[11px] text-customColor18 text-center"
            >
              {t('add', '+ Add')}
            </div>
          </div>
        </div>
        {idea && (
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

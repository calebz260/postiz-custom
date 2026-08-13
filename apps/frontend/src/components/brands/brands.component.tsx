'use client';

import { FC, useCallback, useMemo, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { CreateBrandDto } from '@gitroom/nestjs-libraries/dtos/brands/create.brand.dto';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Button } from '@gitroom/react/form/button';
import { Input } from '@gitroom/react/form/input';
import { Textarea } from '@gitroom/react/form/textarea';
import { Checkbox } from '@gitroom/react/form/checkbox';
import { useModals } from '@gitroom/frontend/components/layout/new-modal';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useBrandsList } from '@gitroom/frontend/components/brands/helpers/use.brands.list';
import { useBrandPublishingStatus } from '@gitroom/frontend/components/brands/helpers/use.brand.publishing.status';
import { useOrgMembers } from '@gitroom/frontend/components/brands/helpers/use.org.members';
import { useBrandReviewers } from '@gitroom/frontend/components/brands/helpers/use.brand.reviewers';
import { showMediaBox } from '@gitroom/frontend/components/media/media.component';
import SafeImage from '@gitroom/react/helpers/safe.image';
import { BrandAnalyticsReport } from '@gitroom/frontend/components/platform-analytics/brand.analytics.report';
import { MultiSelect } from '@gitroom/react/form/multi.select';

export const BrandsComponent = () => {
  const { data, mutate, isLoading } = useBrandsList();
  const modal = useModals();
  const t = useT();

  const openModal = useCallback(
    (brand?: any) => {
      modal.openModal({
        title: brand ? t('edit_brand', 'Edit Brand') : t('new_brand', 'New Brand'),
        children: (close) => (
          <BrandModal brand={brand} close={close} mutate={mutate} />
        ),
      });
    },
    [mutate]
  );

  const openReport = useCallback((brand: any) => {
    modal.openModal({
      title: brand.name,
      size: '80%',
      children: () => <BrandReport brand={brand} />,
    });
  }, []);

  if (isLoading) {
    return null;
  }

  return (
    <div className="flex flex-col gap-[20px] p-[20px] text-textColor">
      <div className="flex justify-between items-center">
        <div className="text-[20px] font-[600]">{t('brands', 'Brands')}</div>
        <Button onClick={() => openModal()}>
          {t('new_brand', 'New Brand')}
        </Button>
      </div>
      {!data?.length ? (
        <div className="text-customColor18 text-[14px]">
          {t(
            'no_brands_yet',
            'No brands yet — create your first one to start organizing content by brand.'
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-[16px]">
          {data.map((brand: any) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              onEdit={() => openModal(brand)}
              onReport={() => openReport(brand)}
              mutate={mutate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const BrandCard: FC<{
  brand: any;
  onEdit: () => void;
  onReport: () => void;
  mutate: () => any;
}> = ({ brand, onEdit, onReport, mutate }) => {
  const fetch = useFetch();
  const t = useT();
  const toaster = useToaster();

  const remove = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      const confirmed = await deleteDialog(
        t(
          'confirm_delete_brand',
          'Are you sure you want to delete this brand?'
        )
      );
      if (!confirmed) {
        return;
      }
      const response = await fetch(`/brands/${brand.id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        toaster.show(t('failed_to_delete_brand', 'Failed to delete brand'), 'warning');
        return;
      }
      toaster.show(t('brand_deleted', 'Brand deleted successfully'), 'success');
      mutate();
    },
    [brand, mutate]
  );

  return (
    <div
      onClick={onEdit}
      className="cursor-pointer bg-newBgColorInner border border-newTableBorder rounded-[var(--radius-md,12px)] p-[16px] flex gap-[12px] items-center hover:border-[#1B6FC9]/50 transition-colors"
    >
      <div className="w-[44px] h-[44px] rounded-[var(--radius-sm,8px)] bg-btnSimple overflow-hidden flex items-center justify-center shrink-0">
        {brand.logo?.path ? (
          <SafeImage
            src={brand.logo.path}
            alt={brand.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-[18px] font-[600]">
            {brand.name?.[0]?.toUpperCase()}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[15px] font-[600] truncate">{brand.name}</div>
        {brand.website && (
          <div className="text-[13px] text-customColor18 truncate">
            {brand.website}
          </div>
        )}
      </div>
      <Button
        onClick={(e: any) => {
          e.stopPropagation();
          onReport();
        }}
        className="!h-[32px] !px-[16px] !text-[12px] shrink-0"
      >
        {t('view_report', 'View Report')}
      </Button>
      {/* Same Button (radius/padding/hover) as View Report, just recolored for
          a destructive action — keeps it visually distinct without falling
          back to an unstyled, un-clickable-looking <div>. */}
      <Button
        onClick={remove}
        className="!h-[32px] !px-[16px] !text-[12px] !bg-red-500/10 !text-red-500 hover:!bg-red-500/20 shrink-0"
      >
        {t('delete', 'Delete')}
      </Button>
    </div>
  );
};

const BrandReport: FC<{ brand: any }> = ({ brand }) => {
  const { data: status, isLoading } = useBrandPublishingStatus(brand.id);
  const t = useT();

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
                className="bg-newBgColorInner border border-newTableBorder rounded-[var(--radius-sm,8px)] px-[16px] py-[10px] flex flex-col items-center min-w-[90px]"
              >
                <div className="text-[24px] font-[700]">{count as number}</div>
                <div className="text-[12px] text-customColor18">{state}</div>
              </div>
            ))}
            {!Object.keys(status?.summary || {}).length && (
              <div className="text-customColor18 text-[14px]">
                {t('no_posts_yet', 'No posts for this brand yet.')}
              </div>
            )}
          </div>
        )}
      </div>
      <BrandAnalyticsReport brandId={brand.id} />
    </div>
  );
};

const BrandModal: FC<{
  brand?: any;
  close: () => void;
  mutate: () => any;
}> = ({ brand, close, mutate }) => {
  const fetch = useFetch();
  const t = useT();
  const toaster = useToaster();
  const [logo, setLogo] = useState<{ id: string; path: string } | undefined>(
    brand?.logo ? { id: brand.logo.id, path: brand.logo.path } : undefined
  );
  const resolver = useMemo(() => classValidatorResolver(CreateBrandDto), []);
  const form = useForm({
    resolver,
    values: {
      name: brand?.name || '',
      description: brand?.description || '',
      website: brand?.website || '',
      guidelines: brand?.guidelines || '',
      logoId: brand?.logoId || '',
      approvalsEnabled: brand?.approvalsEnabled || false,
    },
    mode: 'onChange',
  });

  const pickLogo = useCallback(() => {
    showMediaBox((media: any) => {
      const picked = Array.isArray(media) ? media[0] : media;
      if (!picked) {
        return;
      }
      setLogo(picked);
      form.setValue('logoId', picked.id);
    });
  }, []);

  // Reviewer assignment only applies to an already-saved brand — a
  // brand-in-creation has no id yet to attach reviewers to.
  const { data: orgMembers } = useOrgMembers();
  const { data: reviewers, mutate: mutateReviewers } = useBrandReviewers(
    brand?.id
  );
  const reviewerUserIds: string[] = useMemo(
    () => (reviewers || []).map((r: any) => r.userId as string),
    [reviewers]
  );
  const toggleReviewer = useCallback(
    async (selected: Array<string | number>) => {
      const next = new Set<string>(selected.map(String));
      const current = new Set<string>(reviewerUserIds);
      const toAdd = [...next].filter((id) => !current.has(id));
      const toRemove = [...current].filter((id) => !next.has(id));

      await Promise.all([
        ...toAdd.map((userId) =>
          fetch(`/brands/${brand.id}/reviewers`, {
            method: 'POST',
            body: JSON.stringify({ userId }),
          })
        ),
        ...toRemove.map((userId) =>
          fetch(`/brands/${brand.id}/reviewers/${userId}`, {
            method: 'DELETE',
          })
        ),
      ]);
      mutateReviewers();
    },
    [reviewerUserIds, brand?.id]
  );

  const submit = useCallback(
    async (values: any) => {
      const response = await fetch(brand ? `/brands/${brand.id}` : '/brands', {
        method: brand ? 'PUT' : 'POST',
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        toaster.show(t('failed_to_save_brand', 'Failed to save brand'), 'warning');
        return;
      }
      toaster.show(
        brand ? t('brand_updated', 'Brand updated') : t('brand_created', 'Brand created'),
        'success'
      );
      await mutate();
      close();
    },
    [brand]
  );

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(submit)}
        className="flex flex-col gap-[16px] w-[440px]"
      >
        <div className="flex items-center gap-[12px]">
          <div
            onClick={pickLogo}
            className="cursor-pointer w-[56px] h-[56px] rounded-[var(--radius-sm,8px)] bg-btnSimple overflow-hidden flex items-center justify-center shrink-0 border border-newTableBorder"
          >
            {logo?.path ? (
              <SafeImage
                src={logo.path}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-[10px] text-customColor18 text-center px-[4px]">
                {t('add_logo', 'Add Logo')}
              </span>
            )}
          </div>
          <div className="text-[13px] text-customColor18 flex-1">
            {t(
              'click_to_set_logo',
              'Click the square to pick a logo from your media library'
            )}
          </div>
        </div>
        <Input
          label={t('brand_name', 'Name')}
          name="name"
          placeholder={t('brand_name_placeholder', 'e.g. Acme Inc')}
        />
        <Input
          label={t('website', 'Website')}
          name="website"
          placeholder="https://"
        />
        <Textarea label={t('description', 'Description')} name="description" />
        <Textarea
          label={t('brand_guidelines', 'Guidelines (voice, tone, colors)')}
          name="guidelines"
        />
        <Checkbox
          name="approvalsEnabled"
          label={t(
            'require_approval',
            'Require approval before scheduling posts for this brand'
          )}
        />
        {brand?.id && (
          <MultiSelect
            label={t(
              'reviewers',
              'Reviewers (leave empty to let any admin approve)'
            )}
            hideErrors={true}
            options={(orgMembers || []).map((member: any) => ({
              label: member.user.email,
              value: member.user.id,
            }))}
            value={reviewerUserIds}
            onChange={toggleReviewer}
          />
        )}
        <Button type="submit">{t('save', 'Save')}</Button>
      </form>
    </FormProvider>
  );
};

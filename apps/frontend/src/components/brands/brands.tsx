'use client';
import 'reflect-metadata';

import React, { FC, Fragment, useCallback, useState } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import useSWR from 'swr';
import { Button } from '@gitroom/react/form/button';
import { Input } from '@gitroom/react/form/input';
import { Textarea } from '@gitroom/react/form/textarea';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useModals } from '@gitroom/frontend/components/layout/new-modal';
import { LoadingComponent } from '@gitroom/frontend/components/layout/loading';

const BrandFormModal: FC<{
  onSave: (data: { id?: string; name: string; logoUrl?: string; description?: string; colors?: string }) => void;
  onCancel: () => void;
  initialValues?: { id?: string; name: string; logoUrl?: string; description?: string; colors?: string };
}> = ({ onSave, onCancel, initialValues }) => {
  const [name, setName] = useState(initialValues?.name || '');
  const [logoUrl, setLogoUrl] = useState(initialValues?.logoUrl || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [colors, setColors] = useState(initialValues?.colors || '');
  const t = useT();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave({
        id: initialValues?.id,
        name: name.trim(),
        logoUrl: logoUrl.trim() || undefined,
        description: description.trim() || undefined,
        colors: colors.trim() || undefined,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-[20px]">
      <Input
        label="Brand Name"
        name="name"
        value={name}
        disableForm={true}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter brand name"
        autoFocus
      />
      <Input
        label="Logo URL"
        name="logoUrl"
        value={logoUrl}
        disableForm={true}
        onChange={(e) => setLogoUrl(e.target.value)}
        placeholder="https://example.com/logo.png"
      />
      <Textarea
        label="Description"
        name="description"
        value={description}
        disableForm={true}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Brand description"
      />
      <Input
        label="Colors"
        name="colors"
        value={colors}
        disableForm={true}
        onChange={(e) => setColors(e.target.value)}
        placeholder="#FF0000, #00FF00"
      />
      <div className="flex gap-[12px] justify-end">
        <Button type="button" secondary onClick={onCancel}>
          {t('cancel', 'Cancel')}
        </Button>
        <Button type="submit" disabled={!name.trim()}>
          {t('save', 'Save')}
        </Button>
      </div>
    </form>
  );
};

export const Brands: FC = () => {
  const fetch = useFetch();
  const modal = useModals();
  const toaster = useToaster();
  const t = useT();

  const loadBrands = useCallback(async () => {
    return (await fetch('/custom/brands')).json();
  }, []);

  const { data, isLoading, mutate } = useSWR('brands', loadBrands, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    revalidateOnMount: true,
    refreshWhenHidden: false,
    refreshWhenOffline: false,
    fallbackData: [],
  });

  const openCreateModal = useCallback(() => {
    modal.openModal({
      title: 'Create Brand',
      closeOnEscape: true,
      closeOnClickOutside: false,
      children: (
        <BrandFormModal
          onSave={async (formData) => {
            try {
              await fetch('/custom/brands', {
                method: 'POST',
                body: JSON.stringify(formData),
              });
              modal.closeCurrent();
              mutate();
              toaster.show('Brand created', 'success');
            } catch {
              toaster.show('Failed to create brand', 'warning');
            }
          }}
          onCancel={() => modal.closeCurrent()}
        />
      ),
    });
  }, []);

  const openEditModal = useCallback(
    (brand: any) => () => {
      modal.openModal({
        title: 'Edit Brand',
        closeOnEscape: true,
        closeOnClickOutside: false,
        children: (
          <BrandFormModal
            initialValues={brand}
            onSave={async (formData) => {
              try {
                await fetch('/custom/brands', {
                  method: 'PUT',
                  body: JSON.stringify(formData),
                });
                modal.closeCurrent();
                mutate();
                toaster.show('Brand updated', 'success');
              } catch {
                toaster.show('Failed to update brand', 'warning');
              }
            }}
            onCancel={() => modal.closeCurrent()}
          />
        ),
      });
    },
    []
  );

  const deleteBrand = useCallback(
    (brand: any) => async () => {
      if (await deleteDialog(`Are you sure you want to delete "${brand.name}"?`)) {
        try {
          await fetch(`/custom/brands/${brand.id}`, {
            method: 'DELETE',
          });
          mutate();
          toaster.show('Brand deleted', 'success');
        } catch {
          toaster.show('Failed to delete brand', 'warning');
        }
      }
    },
    []
  );

  if (isLoading) {
    return <LoadingComponent />;
  }

  return (
    <div className="flex flex-col p-[24px]">
      <div className="flex items-center justify-between mb-[16px]">
        <div>
          <h3 className="text-[20px] font-[600]">
            {t('brands', 'Brands')} ({data?.length || 0})
          </h3>
          <div className="text-textItemBlur mt-[4px] text-[14px]">
            Manage your brands and their visual identity.
          </div>
        </div>
        <Button onClick={openCreateModal}>Create Brand</Button>
      </div>

      {(!data || data.length === 0) ? (
        <div className="flex-1 flex justify-center items-center pt-[80px]">
          <div className="flex flex-col gap-[12px] text-center">
            <div className="text-[48px]">🏷️</div>
            <div className="font-[600] text-[20px]">
              {t('no_brands', 'No brands yet')}
            </div>
            <div className="text-[14px] text-textItemBlur">
              Create your first brand to get started.
            </div>
            <div className="mt-[8px]">
              <Button onClick={openCreateModal}>
                {t('create_first_brand', 'Create your first brand')}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-newBgColorInner border border-tableBorder rounded-[12px] overflow-hidden">
          <div className="grid grid-cols-[1fr,1fr,1fr,auto] gap-[16px] p-[16px] border-b border-tableBorder text-textItemBlur text-[12px] font-[600] uppercase tracking-wider">
            <div>{t('brand_name', 'Brand Name')}</div>
            <div>{t('description', 'Description')}</div>
            <div>{t('colors', 'Colors')}</div>
            <div className="text-right">{t('actions', 'Actions')}</div>
          </div>
          {data?.map((brand: any) => (
            <div
              key={brand.id}
              className="grid grid-cols-[1fr,1fr,1fr,auto] gap-[16px] p-[16px] border-b border-tableBorder last:border-b-0 items-center hover:bg-boxHover transition-colors"
            >
              <div className="flex items-center gap-[12px]">
                {brand.logoUrl ? (
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="w-[32px] h-[32px] rounded-[8px] object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-[32px] h-[32px] rounded-[8px] bg-primary/20 flex items-center justify-center text-[14px] font-[600]">
                    {brand.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="font-[500]">{brand.name}</div>
              </div>
              <div className="text-textItemBlur text-[14px] line-clamp-1">
                {brand.description || '—'}
              </div>
              <div className="flex gap-[6px]">
                {brand.colors ? (
                  brand.colors.split(',').map((color: string, i: number) => (
                    <div
                      key={i}
                      className="w-[20px] h-[20px] rounded-[4px] border border-tableBorder"
                      style={{ backgroundColor: color.trim() }}
                      title={color.trim()}
                    />
                  ))
                ) : (
                  <span className="text-textItemBlur text-[14px]">—</span>
                )}
              </div>
              <div className="flex gap-[8px] justify-end">
                <Button secondary onClick={openEditModal(brand)}>
                  {t('edit', 'Edit')}
                </Button>
                <Button onClick={deleteBrand(brand)}>
                  {t('delete', 'Delete')}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

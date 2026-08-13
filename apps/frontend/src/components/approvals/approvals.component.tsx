'use client';

import { FC, useCallback, useState } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Button } from '@gitroom/react/form/button';
import { Textarea } from '@gitroom/react/form/textarea';
import { useModals } from '@gitroom/frontend/components/layout/new-modal';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { usePendingApprovals } from '@gitroom/frontend/components/approvals/helpers/use.pending.approvals';
import SafeImage from '@gitroom/react/helpers/safe.image';

export const ApprovalsComponent = () => {
  const { data, mutate, isLoading } = usePendingApprovals();
  const t = useT();

  if (isLoading) {
    return null;
  }

  return (
    <div className="flex flex-col gap-[20px] p-[20px] text-textColor">
      <div className="text-[20px] font-[600]">
        {t('approvals', 'Approvals')}
      </div>
      {!data?.length ? (
        <div className="text-customColor18 text-[14px]">
          {t(
            'no_pending_approvals',
            'Nothing waiting on review — posts submitted from approval-gated brands will show up here.'
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-[12px]">
          {data.map((post: any) => (
            <ApprovalCard key={post.id} post={post} mutate={mutate} />
          ))}
        </div>
      )}
    </div>
  );
};

const ApprovalCard: FC<{ post: any; mutate: () => any }> = ({
  post,
  mutate,
}) => {
  const fetch = useFetch();
  const modal = useModals();
  const toaster = useToaster();
  const t = useT();

  const approve = useCallback(async () => {
    const response = await fetch(`/posts/${post.id}/approval`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'APPROVED' }),
    });
    if (!response.ok) {
      toaster.show(
        t('failed_to_approve_post', 'Failed to approve post'),
        'warning'
      );
      return;
    }
    await mutate();
    toaster.show(t('post_approved', 'Post approved'), 'success');
  }, [post, mutate]);

  const reject = useCallback(() => {
    modal.openModal({
      title: t('reject_post', 'Reject Post'),
      children: (close) => (
        <RejectModal
          onReject={async (comment) => {
            const response = await fetch(`/posts/${post.id}/approval`, {
              method: 'PUT',
              body: JSON.stringify({ status: 'REJECTED', comment }),
            });
            if (!response.ok) {
              toaster.show(
                t('failed_to_reject_post', 'Failed to reject post'),
                'warning'
              );
              return;
            }
            await mutate();
            toaster.show(t('post_rejected', 'Post rejected'), 'success');
            close();
          }}
        />
      ),
    });
  }, [post, mutate]);

  return (
    <div className="bg-newBgColorInner border border-newTableBorder rounded-[12px] p-[16px] flex gap-[12px]">
      {post.integration?.picture && (
        <SafeImage
          src={post.integration.picture}
          alt={post.integration.name}
          className="w-[36px] h-[36px] rounded-full object-cover shrink-0"
        />
      )}
      <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
        <div className="flex gap-[8px] text-[12px] text-customColor18">
          {post.brand?.name && <span>{post.brand.name}</span>}
          {post.idea?.title && <span>· {post.idea.title}</span>}
          {post.integration?.name && <span>· {post.integration.name}</span>}
        </div>
        <div
          className="text-[14px] line-clamp-3"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
        <div className="flex gap-[8px] mt-[8px]">
          <Button onClick={approve} className="!h-[32px] !text-[12px]">
            {t('approve', 'Approve')}
          </Button>
          <Button
            onClick={reject}
            className="!h-[32px] !text-[12px] bg-red-500 hover:bg-red-600"
          >
            {t('reject', 'Reject')}
          </Button>
        </div>
      </div>
    </div>
  );
};

const RejectModal: FC<{ onReject: (comment?: string) => void }> = ({
  onReject,
}) => {
  const [comment, setComment] = useState('');
  const t = useT();

  return (
    <div className="flex flex-col gap-[16px] w-[380px]">
      <Textarea
        name="comment"
        disableForm={true}
        label={t('reason_optional', 'Reason (optional)')}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <Button
        onClick={() => onReject(comment || undefined)}
        className="bg-red-500 hover:bg-red-600"
      >
        {t('reject', 'Reject')}
      </Button>
    </div>
  );
};

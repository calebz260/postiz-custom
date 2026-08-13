export const dynamic = 'force-dynamic';
import { CampaignsComponent } from '@gitroom/frontend/components/campaigns/campaigns.component';
import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'KwikSocial' : 'Gitroom'} Campaigns`,
  description: '',
};

export default async function Page() {
  return <CampaignsComponent />;
}

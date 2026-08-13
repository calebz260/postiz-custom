export const dynamic = 'force-dynamic';
import { ContentPillarsComponent } from '@gitroom/frontend/components/content-pillars/content-pillars.component';
import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'KwikSocial' : 'Gitroom'} Content Pillars`,
  description: '',
};

export default async function Page() {
  return <ContentPillarsComponent />;
}

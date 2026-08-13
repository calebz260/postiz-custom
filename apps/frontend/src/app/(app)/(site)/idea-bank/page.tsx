export const dynamic = 'force-dynamic';
import { IdeaBankComponent } from '@gitroom/frontend/components/idea-bank/idea-bank.component';
import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'KwikSocial' : 'Gitroom'} Idea Bank`,
  description: '',
};

export default async function Page() {
  return <IdeaBankComponent />;
}

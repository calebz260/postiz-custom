export const dynamic = 'force-dynamic';
import { Brands } from '@gitroom/frontend/components/brands/brands';
import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'GKK MCS' : 'Gitroom'} Brands`,
  description: '',
};

export default async function Index() {
  return <Brands />;
}

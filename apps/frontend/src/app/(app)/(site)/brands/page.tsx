export const dynamic = 'force-dynamic';
import { BrandsComponent } from '@gitroom/frontend/components/brands/brands.component';
import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'KwikSocial' : 'Gitroom'} Brands`,
  description: '',
};

export default async function Page() {
  return <BrandsComponent />;
}

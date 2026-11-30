import { StoreCatalog } from '@/components/catalog';

export default async function Page({ params, searchParams }: {
  params: Promise<{ storeId: string }>;
  searchParams: Promise<{ producto?: string | string[] }>;
}) {
  const { storeId } = await params;
  const { producto } = await searchParams;
  return <StoreCatalog key={storeId} storeId={storeId} initialProductId={typeof producto === 'string' ? producto : undefined} />;
}

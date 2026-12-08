import { Suspense } from 'react';
import { PageSpinner } from '../../components/Skeleton';

export default function ListingsLayout({ children }) {
  return <Suspense fallback={<PageSpinner />}>{children}</Suspense>;
}

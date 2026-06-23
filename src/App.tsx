import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { ProductDetailSkeleton, ProductListSkeleton } from './components/Skeleton';
import ProductListPage from './pages/ProductListPage';

const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function PageFallback() {
  return <ProductListSkeleton />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ProductListPage />} />
          <Route
            path="/products/:id"
            element={
              <Suspense fallback={<ProductDetailSkeleton />}>
                <ProductDetailPage />
              </Suspense>
            }
          />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<PageFallback />}>
                <AdminPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

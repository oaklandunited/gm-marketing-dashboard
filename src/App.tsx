import { BrandProvider } from './hooks/useBrandContext';
import { Layout } from './components/Layout';

export default function App() {
  return (
    <BrandProvider>
      <Layout />
    </BrandProvider>
  );
}

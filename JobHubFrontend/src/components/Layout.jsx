import Navbar from './Navbar';
import Toast from './Toast';
import { useToast } from '../hooks/useToast';

export default function Layout({ children }) {
  const { toast, hideToast } = useToast();
  
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {children}
      </main>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
        />
      )}
    </div>
  );
}
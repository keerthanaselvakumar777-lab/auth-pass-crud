import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import AppRoutes from './routes/AppRoutes';

const App = () => (
  <BrowserRouter>
    <NotificationProvider>
      <AuthProvider>
        <Navbar />
        <AppRoutes />
      </AuthProvider>
    </NotificationProvider>
  </BrowserRouter>
);

export default App;

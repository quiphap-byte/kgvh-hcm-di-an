import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initializeDB } from './data/db';

// Khởi tạo cơ sở dữ liệu và đồng bộ với Firebase Firestore ngay khi ứng dụng khởi chạy
initializeDB();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);


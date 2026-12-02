import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { GithubStarsProvider } from './context/GithubStarsContext';
import GooglePlacesIntelligence from './page/GooglePlacesIntelligence';

const App: React.FC = () => {
  return (
    <GithubStarsProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#161b22',
              color: '#f0f6fc',
              border: '1px solid #30363d',
              borderRadius: '10px',
              fontSize: '14px',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#161b22',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#161b22',
              },
            },
          }}
        />
        <Routes>
          <Route path="/" element={<GooglePlacesIntelligence />} />
          <Route path="/local-business-intelligence" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </GithubStarsProvider>
  );
};

export default App;

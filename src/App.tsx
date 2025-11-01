import React from 'react';
import ChatApp from './ChatApp';

const ViewportFit: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="viewport-fit-root">
      {children}
    </div>
  );
};

function App() {
  return (
    <ViewportFit>
      <ChatApp />
    </ViewportFit>
  );
}

export default App;

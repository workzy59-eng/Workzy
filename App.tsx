
import React from 'react';
import TripPlanner from './components/TripPlanner';

const App: React.FC = () => {
  return (
    <div className="min-h-screen text-gray-100 font-sans">
      <main>
        <TripPlanner />
      </main>
    </div>
  );
};

export default App;

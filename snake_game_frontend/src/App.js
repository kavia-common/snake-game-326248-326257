import React from 'react';
import './App.css';
import SnakeGame from './components/SnakeGame';

// PUBLIC_INTERFACE
/**
 * Main App component - Entry point for the Snake Game application
 * Renders the complete Snake game interface with modern styling
 */
function App() {
  return (
    <div className="App">
      <SnakeGame />
    </div>
  );
}

export default App;

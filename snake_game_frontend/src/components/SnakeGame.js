import React, { useState, useEffect, useCallback, useRef } from 'react';
import './SnakeGame.css';

// Game configuration constants
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 5;

// PUBLIC_INTERFACE
/**
 * SnakeGame component - A complete implementation of the classic Snake game
 * Features:
 * - Grid-based gameplay with keyboard controls
 * - Growing snake mechanic when eating food
 * - Score tracking and high score persistence
 * - Game over detection (wall collision and self-collision)
 * - Pause/Resume functionality
 * - Speed increases as score grows
 */
function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState(generateFood(INITIAL_SNAKE));
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(
    parseInt(localStorage.getItem('snakeHighScore')) || 0
  );
  const [isPaused, setIsPaused] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  
  const directionRef = useRef(direction);
  const gameLoopRef = useRef(null);

  // Update direction ref when direction changes
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  // PUBLIC_INTERFACE
  /**
   * Generate random food position that doesn't overlap with snake
   * @param {Array} currentSnake - Current snake body positions
   * @returns {Object} Food position {x, y}
   */
  function generateFood(currentSnake) {
    let newFood;
    let collision;
    
    do {
      collision = false;
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      
      // Check if food overlaps with snake
      for (let segment of currentSnake) {
        if (segment.x === newFood.x && segment.y === newFood.y) {
          collision = true;
          break;
        }
      }
    } while (collision);
    
    return newFood;
  }

  // PUBLIC_INTERFACE
  /**
   * Check if a position collides with the snake body
   * @param {Object} position - Position to check {x, y}
   * @param {Array} snakeBody - Snake body to check against
   * @returns {boolean} True if collision detected
   */
  function checkCollision(position, snakeBody) {
    // Check wall collision
    if (
      position.x < 0 ||
      position.x >= GRID_SIZE ||
      position.y < 0 ||
      position.y >= GRID_SIZE
    ) {
      return true;
    }

    // Check self collision (skip first segment as it's the head)
    for (let i = 1; i < snakeBody.length; i++) {
      if (snakeBody[i].x === position.x && snakeBody[i].y === position.y) {
        return true;
      }
    }

    return false;
  }

  // PUBLIC_INTERFACE
  /**
   * Main game loop - moves snake and checks game state
   */
  const gameLoop = useCallback(() => {
    if (gameOver || isPaused || !gameStarted) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y
      };

      // Check for collisions
      if (checkCollision(newHead, prevSnake)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check if food is eaten
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((prevScore) => {
          const newScore = prevScore + 10;
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem('snakeHighScore', newScore.toString());
          }
          return newScore;
        });
        setFood(generateFood(newSnake));
        // Snake grows - don't remove tail
        return newSnake;
      }

      // Remove tail if no food eaten
      newSnake.pop();
      return newSnake;
    });
  }, [gameOver, isPaused, gameStarted, food, highScore]);

  // Set up game loop with dynamic speed
  useEffect(() => {
    if (gameStarted && !gameOver && !isPaused) {
      const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * SPEED_INCREMENT);
      gameLoopRef.current = setInterval(gameLoop, speed);
    }

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameLoop, gameStarted, gameOver, isPaused, score]);

  // PUBLIC_INTERFACE
  /**
   * Handle keyboard input for snake direction control
   */
  const handleKeyPress = useCallback((e) => {
    if (!gameStarted || gameOver) return;

    const key = e.key.toLowerCase();

    // Pause on spacebar
    if (key === ' ' || key === 'spacebar') {
      e.preventDefault();
      setIsPaused((prev) => !prev);
      return;
    }

    // Prevent moving in opposite direction
    const currentDir = directionRef.current;
    
    switch (key) {
      case 'arrowup':
      case 'w':
        if (currentDir.y === 0) {
          setDirection({ x: 0, y: -1 });
        }
        e.preventDefault();
        break;
      case 'arrowdown':
      case 's':
        if (currentDir.y === 0) {
          setDirection({ x: 0, y: 1 });
        }
        e.preventDefault();
        break;
      case 'arrowleft':
      case 'a':
        if (currentDir.x === 0) {
          setDirection({ x: -1, y: 0 });
        }
        e.preventDefault();
        break;
      case 'arrowright':
      case 'd':
        if (currentDir.x === 0) {
          setDirection({ x: 1, y: 0 });
        }
        e.preventDefault();
        break;
      default:
        break;
    }
  }, [gameStarted, gameOver]);

  // Add keyboard event listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  // PUBLIC_INTERFACE
  /**
   * Start or restart the game
   */
  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
    setGameStarted(true);
  };

  // PUBLIC_INTERFACE
  /**
   * Toggle pause state
   */
  const togglePause = () => {
    if (gameStarted && !gameOver) {
      setIsPaused((prev) => !prev);
    }
  };

  return (
    <div className="snake-game-container">
      <div className="game-header">
        <h1 className="game-title">Snake Game</h1>
        <div className="score-container">
          <div className="score-item">
            <span className="score-label">Score:</span>
            <span className="score-value">{score}</span>
          </div>
          <div className="score-item">
            <span className="score-label">High Score:</span>
            <span className="score-value high-score">{highScore}</span>
          </div>
        </div>
      </div>

      <div className="game-board-wrapper">
        <div 
          className="game-board"
          style={{
            width: `${GRID_SIZE * CELL_SIZE}px`,
            height: `${GRID_SIZE * CELL_SIZE}px`,
            gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`
          }}
        >
          {/* Render grid cells */}
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
            const x = index % GRID_SIZE;
            const y = Math.floor(index / GRID_SIZE);
            
            // Check if this cell contains snake
            const isSnakeHead = snake[0]?.x === x && snake[0]?.y === y;
            const isSnakeBody = snake.slice(1).some(segment => segment.x === x && segment.y === y);
            const isFood = food.x === x && food.y === y;
            
            let cellClass = 'grid-cell';
            if (isSnakeHead) cellClass += ' snake-head';
            else if (isSnakeBody) cellClass += ' snake-body';
            if (isFood) cellClass += ' food';
            
            return <div key={index} className={cellClass} />;
          })}
        </div>

        {/* Game overlay messages */}
        {!gameStarted && (
          <div className="game-overlay">
            <div className="overlay-content">
              <h2>Ready to Play?</h2>
              <p>Use arrow keys or WASD to control the snake</p>
              <button className="game-button primary" onClick={startGame}>
                Start Game
              </button>
            </div>
          </div>
        )}

        {isPaused && gameStarted && (
          <div className="game-overlay">
            <div className="overlay-content">
              <h2>Paused</h2>
              <button className="game-button primary" onClick={togglePause}>
                Resume
              </button>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="game-overlay game-over">
            <div className="overlay-content">
              <h2>Game Over!</h2>
              <p className="final-score">Final Score: {score}</p>
              {score === highScore && score > 0 && (
                <p className="new-high-score">🎉 New High Score! 🎉</p>
              )}
              <button className="game-button primary" onClick={startGame}>
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="game-controls">
        <div className="controls-section">
          <h3>Controls</h3>
          <div className="control-items">
            <div className="control-item">
              <span className="control-key">↑ ↓ ← →</span>
              <span className="control-desc">or</span>
              <span className="control-key">W A S D</span>
              <span className="control-desc">Move snake</span>
            </div>
            <div className="control-item">
              <span className="control-key">Space</span>
              <span className="control-desc">Pause/Resume</span>
            </div>
          </div>
        </div>

        {gameStarted && !gameOver && (
          <button 
            className="game-button secondary" 
            onClick={togglePause}
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>
        )}
      </div>

      <div className="game-description">
        <p>
          Control the snake to eat food and grow longer. Avoid hitting the walls or yourself!
          The game gets faster as your score increases. Good luck!
        </p>
      </div>
    </div>
  );
}

export default SnakeGame;

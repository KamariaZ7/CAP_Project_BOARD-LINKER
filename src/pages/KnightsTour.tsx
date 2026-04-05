import React, { useState, useEffect } from 'react';
import { Clock, Trophy, RefreshCw, Play, Settings } from 'lucide-react';

type GameState = 'setup' | 'playing' | 'won' | 'lost';

const BOARD_SIZES = [5, 6, 7, 8];
const TIME_LIMITS: Record<number, number> = {
  5: 10 * 60,
  6: 15 * 60,
  7: 20 * 60,
  8: 25 * 60,
};

const KNIGHT_MOVES = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1]
];

export default function KnightsTour() {
  const [gameState, setGameState] = useState<GameState>('setup');
  const [boardSize, setBoardSize] = useState<number>(5);
  const [timerMode, setTimerMode] = useState<boolean>(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [knightPos, setKnightPos] = useState<[number, number] | null>(null);
  const [visited, setVisited] = useState<number[][]>([]);
  const [stepCount, setStepCount] = useState<number>(0);
  const [validMoves, setValidMoves] = useState<[number, number][]>([]);

  // Timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState === 'playing' && timerMode && timeRemaining > 0) {
      timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setGameState('lost');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState, timerMode, timeRemaining]);

  const startGame = () => {
    const newVisited = Array(boardSize).fill(0).map(() => Array(boardSize).fill(0));
    setVisited(newVisited);
    setKnightPos(null);
    setStepCount(0);
    setValidMoves([]);
    if (timerMode) {
      setTimeRemaining(TIME_LIMITS[boardSize]);
    }
    setGameState('playing');
  };

  const getValidMoves = (r: number, c: number, currentVisited: number[][]) => {
    const moves: [number, number][] = [];
    for (const [dr, dc] of KNIGHT_MOVES) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < boardSize && nc >= 0 && nc < boardSize && currentVisited[nr][nc] === 0) {
        moves.push([nr, nc]);
      }
    }
    return moves;
  };

  const handleCellClick = (r: number, c: number) => {
    if (gameState !== 'playing') return;

    if (knightPos === null) {
      // First move
      const newVisited = [...visited.map(row => [...row])];
      newVisited[r][c] = 1;
      setVisited(newVisited);
      setKnightPos([r, c]);
      setStepCount(1);
      setValidMoves(getValidMoves(r, c, newVisited));
      
      if (boardSize * boardSize === 1) {
         setGameState('won');
      }
    } else {
      // Subsequent moves
      const isValidMove = validMoves.some(([vr, vc]) => vr === r && vc === c);
      if (isValidMove) {
        const newVisited = [...visited.map(row => [...row])];
        const newStep = stepCount + 1;
        newVisited[r][c] = newStep;
        setVisited(newVisited);
        setKnightPos([r, c]);
        setStepCount(newStep);
        
        const nextMoves = getValidMoves(r, c, newVisited);
        setValidMoves(nextMoves);

        if (newStep === boardSize * boardSize) {
          setGameState('won');
        } else if (nextMoves.length === 0) {
          setGameState('lost');
        }
      }
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">การเดินทางของอัศวิน (Knight's Tour)</h1>
        <p className="text-gray-600">เดินหมากม้าให้ครบทุกช่องบนกระดาน โดยห้ามซ้ำช่องเดิม!</p>
      </div>

      {gameState === 'setup' ? (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Settings className="w-6 h-6 text-orange-500" /> ตั้งค่าเกม
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ขนาดกระดาน</label>
              <div className="grid grid-cols-4 gap-3">
                {BOARD_SIZES.map(size => (
                  <button
                    key={size}
                    onClick={() => setBoardSize(size)}
                    className={`py-3 rounded-lg border-2 font-bold transition-colors ${
                      boardSize === size 
                        ? 'border-orange-500 bg-orange-50 text-orange-700' 
                        : 'border-gray-200 hover:border-orange-200 text-gray-600'
                    }`}
                  >
                    {size} x {size}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">โหมดจับเวลา</label>
              <div className="flex gap-4">
                <button
                  onClick={() => setTimerMode(false)}
                  className={`flex-1 py-3 rounded-lg border-2 font-medium transition-colors ${
                    !timerMode 
                      ? 'border-orange-500 bg-orange-50 text-orange-700' 
                      : 'border-gray-200 hover:border-orange-200 text-gray-600'
                  }`}
                >
                  ไม่จับเวลา
                </button>
                <button
                  onClick={() => setTimerMode(true)}
                  className={`flex-1 py-3 rounded-lg border-2 font-medium transition-colors ${
                    timerMode 
                      ? 'border-orange-500 bg-orange-50 text-orange-700' 
                      : 'border-gray-200 hover:border-orange-200 text-gray-600'
                  }`}
                >
                  จับเวลา ({TIME_LIMITS[boardSize] / 60} นาที)
                </button>
              </div>
            </div>

            <button
              onClick={startGame}
              className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-lg flex items-center justify-center gap-2 transition-colors mt-8"
            >
              <Play className="w-5 h-5" /> เริ่มเกม
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
          {/* Game Info Panel */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 w-full lg:w-64 flex-shrink-0">
            <div className="space-y-6">
              <div>
                <div className="text-sm text-gray-500 mb-1">ความคืบหน้า</div>
                <div className="text-3xl font-bold text-gray-900">
                  {stepCount} <span className="text-lg text-gray-500 font-normal">/ {boardSize * boardSize}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-orange-500 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${(stepCount / (boardSize * boardSize)) * 100}%` }}
                  ></div>
                </div>
              </div>

              {timerMode && (
                <div>
                  <div className="text-sm text-gray-500 mb-1 flex items-center gap-1">
                    <Clock className="w-4 h-4" /> เวลาที่เหลือ
                  </div>
                  <div className={`text-3xl font-bold ${timeRemaining < 60 ? 'text-red-600' : 'text-gray-900'}`}>
                    {formatTime(timeRemaining)}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100">
                <button
                  onClick={() => setGameState('setup')}
                  className="w-full py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" /> เริ่มใหม่
                </button>
              </div>
            </div>
          </div>

          {/* Game Board */}
          <div className="flex-1 flex flex-col items-center">
            {(gameState === 'won' || gameState === 'lost') && (
              <div className={`mb-6 p-6 rounded-xl w-full max-w-md text-center ${
                gameState === 'won' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                <Trophy className={`w-12 h-12 mx-auto mb-2 ${gameState === 'won' ? 'text-green-600' : 'text-red-600'}`} />
                <h2 className="text-2xl font-bold mb-2">
                  {gameState === 'won' ? 'Congratulations!' : 'You Lose!'}
                </h2>
                <p className="text-lg">
                  คุณเดินได้ {stepCount} / {boardSize * boardSize} ช่อง
                </p>
                {gameState === 'won' && timerMode && (
                  <p className="mt-1">
                    ใช้เวลาไป {formatTime(TIME_LIMITS[boardSize] - timeRemaining)} นาที
                  </p>
                )}
              </div>
            )}

            <div 
              className="grid gap-1 bg-gray-800 p-2 rounded-lg shadow-xl"
              style={{ 
                gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))` 
              }}
            >
              {visited.map((row, r) => (
                row.map((cellStep, c) => {
                  const isKnightHere = knightPos?.[0] === r && knightPos?.[1] === c;
                  const isValidMove = validMoves.some(([vr, vc]) => vr === r && vc === c);
                  const isLight = (r + c) % 2 === 0;
                  
                  let bgColor = isLight ? 'bg-[#f0d9b5]' : 'bg-[#b58863]';
                  
                  if (isKnightHere) {
                    bgColor = 'bg-yellow-400';
                  } else if (isValidMove) {
                    bgColor = isLight ? 'bg-[#cdd26a]' : 'bg-[#aaa23a]'; // Highlight valid moves
                  } else if (cellStep > 0) {
                    bgColor = 'bg-gray-400'; // Visited
                  }

                  return (
                    <div
                      key={`${r}-${c}`}
                      onClick={() => handleCellClick(r, c)}
                      className={`
                        w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 flex items-center justify-center text-xl sm:text-2xl font-bold
                        ${bgColor}
                        ${(isValidMove || (knightPos === null && gameState === 'playing')) ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}
                        transition-colors
                      `}
                    >
                      {isKnightHere ? (
                        <span className="text-4xl drop-shadow-md">♞</span>
                      ) : cellStep > 0 ? (
                        <span className="text-white opacity-80">{cellStep}</span>
                      ) : isValidMove ? (
                        <div className="w-4 h-4 bg-black opacity-20 rounded-full"></div>
                      ) : null}
                    </div>
                  );
                })
              ))}
            </div>
            
            {gameState === 'playing' && knightPos === null && (
              <p className="mt-6 text-lg text-gray-600 font-medium animate-pulse">
                คลิกที่ช่องใดก็ได้เพื่อวางม้าตัวแรก
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Dices, Trophy, RefreshCw, Play, Settings, 
  Eye, EyeOff, Info, CheckCircle2, AlertCircle,
  ChevronRight, HelpCircle, Users, LogIn, Plus,
  Copy, Check, ArrowRight, Loader2
} from 'lucide-react';
import { 
  collection, doc, setDoc, getDoc, updateDoc, 
  onSnapshot, query, where, serverTimestamp,
  runTransaction, getDocs, deleteDoc, arrayUnion
} from 'firebase/firestore';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User } from 'firebase/auth';
import { db, auth } from '../firebase';

// --- Types ---

type DiceColor = 'white' | 'blue' | 'red';

interface Dice {
  id: string;
  value: number;
  color: DiceColor;
  isUsed: boolean;
  isSecret: boolean;
}

type CombinationType = 'Three of a Kind' | 'Straight' | 'Pair' | 'High Dice';

interface Combination {
  type: CombinationType;
  value: number; // For tie-breaking within same type
  diceValues: number[];
}

type Prediction = 'ZERO' | 'MIN' | 'MORE' | 'MAX' | null;

interface PlayerState {
  uid: string;
  name: string;
  totalScore: number;
  roundScore: number;
  dice: Dice[];
  prediction: Prediction;
  selectedDiceIds: string[];
  lastCombination: Combination | null;
  setupRollValue: number;
  isReady: boolean;
}

type GamePhase = 'setup' | 'rolling' | 'prediction' | 'turn_selection' | 'reveal' | 'round_summary' | 'game_over';

interface RoomState {
  id: string;
  code: string;
  status: 'waiting' | 'starting' | 'playing' | 'finished';
  playerCount: number;
  currentRound: number;
  currentTurn: number;
  phase: GamePhase;
  activePlayerIndex: number;
  message: string;
  hostId: string;
  createdAt: any;
}

// --- Constants ---

const ROUNDS_PER_GAME = 3;
const TURNS_PER_ROUND = 3;
const DICE_PER_TURN = 3;

const PREDICTIONS = [
  { id: 'ZERO', label: 'ZERO', desc: '0 คะแนนในรอบนี้', reward: '+40 คะแนน' },
  { id: 'MIN', label: 'MIN', desc: '1-6 คะแนนในรอบนี้', reward: 'คะแนนรอบนี้ x2' },
  { id: 'MORE', label: 'MORE', desc: '7-10 คะแนนในรอบนี้', reward: 'คะแนนรอบนี้ x2' },
  { id: 'MAX', label: 'MAX', desc: 'คะแนนสูงสุดในกลุ่ม', reward: 'คะแนนรอบนี้ x2' },
];

// --- Helpers ---

const rollDice = (color: DiceColor, isSecret: boolean): Dice => ({
  id: Math.random().toString(36).substr(2, 9),
  value: Math.floor(Math.random() * 6) + 1,
  color,
  isUsed: false,
  isSecret,
});

const getCombination = (dice: Dice[]): Combination => {
  const values = dice.map(d => d.value).sort((a, b) => a - b);
  const uniqueValues = Array.from(new Set(values));

  // Three of a Kind
  if (uniqueValues.length === 1) {
    return { type: 'Three of a Kind', value: values[0], diceValues: values };
  }

  // Straight (1-2-3, 2-3-4, 3-4-5, 4-5-6)
  if (uniqueValues.length === 3 && values[2] - values[0] === 2) {
    return { type: 'Straight', value: values[2], diceValues: values };
  }

  // Pair
  const counts: Record<number, number> = {};
  values.forEach(v => counts[v] = (counts[v] || 0) + 1);
  const pairValue = Object.entries(counts).find(([_, count]) => count === 2);
  if (pairValue) {
    const kicker = values.find(v => v !== Number(pairValue[0]))!;
    return { type: 'Pair', value: Number(pairValue[0]) * 10 + kicker, diceValues: values };
  }

  // High Dice
  return { type: 'High Dice', value: Math.max(...values), diceValues: values };
};

const compareCombinations = (a: Combination, b: Combination): number => {
  const rank: Record<CombinationType, number> = {
    'Three of a Kind': 4,
    'Straight': 3,
    'Pair': 2,
    'High Dice': 1,
  };

  if (rank[a.type] !== rank[b.type]) {
    return rank[a.type] - rank[b.type];
  }
  return a.value - b.value;
};

const generateRoomCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// --- Components ---

interface DiceIconProps {
  value: number;
  color: DiceColor;
  isSecret: boolean;
  hidden?: boolean;
  key?: React.Key;
}

const DiceIcon = ({ value, color, isSecret, hidden }: DiceIconProps) => {
  const colorClasses = {
    white: 'bg-white text-gray-800 border-gray-300',
    blue: 'bg-blue-600 text-white border-blue-700',
    red: 'bg-red-600 text-white border-red-700',
  };

  const dots = [
    [],
    [4],
    [0, 8],
    [0, 4, 8],
    [0, 2, 6, 8],
    [0, 2, 4, 6, 8],
    [0, 2, 3, 5, 6, 8],
  ];

  return (
    <div className={`
      relative w-12 h-12 rounded-lg border-2 flex items-center justify-center shadow-sm
      ${colorClasses[color]}
      ${hidden ? 'opacity-50' : ''}
    `}>
      {isSecret && !hidden && (
        <div className="absolute -top-1 -right-1 bg-yellow-400 rounded-full p-0.5 border border-gray-800">
          <EyeOff className="w-2 h-2 text-gray-800" />
        </div>
      )}
      {hidden ? (
        <HelpCircle className="w-6 h-6" />
      ) : (
        <div className="grid grid-cols-3 grid-rows-3 gap-1 w-8 h-8">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className={`rounded-full w-1.5 h-1.5 ${dots[value].includes(i) ? (color === 'white' ? 'bg-gray-800' : 'bg-white') : 'bg-transparent'}`} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function TripleDice() {
  const [user, setUser] = useState<User | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const [playerName, setPlayerName] = useState('');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [copied, setCopied] = useState(false);
  const [playerCountSelect, setPlayerCountSelect] = useState(4);

  // --- Auth & Firebase Listeners ---

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsubscribe;
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      return result.user;
    } catch (error) {
      console.error("Login failed:", error);
      alert("เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      return null;
    }
  };

  useEffect(() => {
    if (!room?.id) return;

    const unsubscribeRoom = onSnapshot(doc(db, 'rooms', room.id), (snapshot) => {
      if (snapshot.exists()) {
        setRoom({ id: snapshot.id, ...snapshot.data() } as RoomState);
      }
    });

    const unsubscribePlayers = onSnapshot(collection(db, 'rooms', room.id, 'players'), (snapshot) => {
      const pData = snapshot.docs.map(d => d.data() as PlayerState);
      setPlayers(pData);
    });

    return () => {
      unsubscribeRoom();
      unsubscribePlayers();
    };
  }, [room?.id]);

  const currentPlayer = useMemo(() => players.find(p => p.uid === user?.uid), [players, user]);
  const isHost = room?.hostId === user?.uid;

  // --- Game Actions ---

  const createRoom = async () => {
    if (!playerName.trim()) return alert('กรุณาใส่ชื่อของคุณ');
    setLoading(true);
    try {
      let currentUser = user;
      if (!currentUser) {
        currentUser = await login();
      }
      if (!currentUser) return;

      const code = generateRoomCode();
      const roomId = code; // Use code as ID for simplicity in joining
      const roomData: RoomState = {
        id: roomId,
        code,
        status: 'waiting',
        playerCount: playerCountSelect,
        currentRound: 1,
        currentTurn: 1,
        phase: 'setup',
        activePlayerIndex: 0,
        message: 'รอผู้เล่นเข้าร่วม...',
        hostId: currentUser.uid,
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'rooms', roomId), roomData);
      await setDoc(doc(db, 'rooms', roomId, 'players', currentUser.uid), {
        uid: currentUser.uid,
        name: playerName,
        totalScore: 0,
        roundScore: 0,
        dice: [],
        prediction: null,
        selectedDiceIds: [],
        lastCombination: null,
        setupRollValue: 0,
        isReady: false,
      });

      setRoom(roomData);
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการสร้างห้อง');
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async () => {
    if (!playerName.trim()) return alert('กรุณาใส่ชื่อของคุณ');
    if (!roomCodeInput.trim()) return alert('กรุณาใส่รหัสห้อง');
    setLoading(true);
    try {
      let currentUser = user;
      if (!currentUser) {
        currentUser = await login();
      }
      if (!currentUser) return;

      const roomId = roomCodeInput.toUpperCase();
      const roomSnap = await getDoc(doc(db, 'rooms', roomId));
      
      if (!roomSnap.exists()) {
        alert('ไม่พบห้องนี้');
        return;
      }

      const roomData = roomSnap.data() as RoomState;
      const playersSnap = await getDocs(collection(db, 'rooms', roomId, 'players'));
      
      if (playersSnap.size >= roomData.playerCount) {
        alert('ห้องเต็มแล้ว');
        return;
      }

      await setDoc(doc(db, 'rooms', roomId, 'players', currentUser.uid), {
        uid: currentUser.uid,
        name: playerName,
        totalScore: 0,
        roundScore: 0,
        dice: [],
        prediction: null,
        selectedDiceIds: [],
        lastCombination: null,
        setupRollValue: 0,
        isReady: false,
      });

      setRoom({ id: roomId, ...roomData });
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการเข้าร่วมห้อง');
    } finally {
      setLoading(false);
    }
  };

  const handleSetupRoll = async () => {
    const roll1 = Math.floor(Math.random() * 6) + 1;
    const roll2 = Math.floor(Math.random() * 6) + 1;
    const roll3 = Math.floor(Math.random() * 6) + 1;
    const total = roll1 + roll2 + roll3;

    await updateDoc(doc(db, 'rooms', room!.id, 'players', user!.uid), {
      setupRollValue: total,
      isReady: true
    });
  };

  useEffect(() => {
    if (!isHost || room?.status !== 'waiting') return;
    if (players.length === room.playerCount && players.every(p => p.isReady)) {
      startGame();
    }
  }, [players, isHost, room?.status]);

  const startGame = async () => {
    // Determine order based on setupRollValue
    const sortedPlayers = [...players].sort((a, b) => b.setupRollValue - a.setupRollValue);
    // We'll use the sorted order for turns. For now, just start round 1.
    await updateDoc(doc(db, 'rooms', room!.id), {
      status: 'playing',
      phase: 'rolling',
      message: 'ทอยลูกเต๋าทั้งหมด!',
      activePlayerIndex: 0
    });
    
    // Roll dice for everyone
    for (const p of players) {
      await updateDoc(doc(db, 'rooms', room!.id, 'players', p.uid), {
        dice: [
          ...Array.from({ length: 7 }).map(() => rollDice('white', false)),
          rollDice('blue', true),
          rollDice('red', true),
        ],
        isReady: false,
        roundScore: 0,
        prediction: null,
        selectedDiceIds: [],
        lastCombination: null,
      });
    }
  };

  const confirmRoll = async () => {
    await updateDoc(doc(db, 'rooms', room!.id, 'players', user!.uid), {
      isReady: true
    });
  };

  useEffect(() => {
    if (!isHost || room?.phase !== 'rolling') return;
    if (players.every(p => p.isReady)) {
      updateDoc(doc(db, 'rooms', room.id), {
        phase: 'prediction',
        message: 'เลือกคำทายผลลัพธ์คะแนนรวมในรอบนี้'
      });
      players.forEach(p => {
        updateDoc(doc(db, 'rooms', room.id, 'players', p.uid), { isReady: false });
      });
    }
  }, [players, isHost, room?.phase]);

  const makePrediction = async (prediction: Prediction) => {
    await updateDoc(doc(db, 'rooms', room!.id, 'players', user!.uid), {
      prediction,
      isReady: true
    });
  };

  useEffect(() => {
    if (!isHost || room?.phase !== 'prediction') return;
    if (players.every(p => p.isReady)) {
      updateDoc(doc(db, 'rooms', room.id), {
        phase: 'turn_selection',
        message: `ตาที่ ${room.currentTurn}: เลือกชุดลูกเต๋า 3 ลูกเพื่อแข่งขัน`,
        activePlayerIndex: 0
      });
      players.forEach(p => {
        updateDoc(doc(db, 'rooms', room.id, 'players', p.uid), { isReady: false });
      });
    }
  }, [players, isHost, room?.phase]);

  const toggleDiceSelection = (diceId: string) => {
    if (room?.phase !== 'turn_selection') return;
    if (currentPlayer?.isReady) return;

    const isSelected = currentPlayer?.selectedDiceIds.includes(diceId);
    let newSelection = [...(currentPlayer?.selectedDiceIds || [])];
    
    if (isSelected) {
      newSelection = newSelection.filter(id => id !== diceId);
    } else if (newSelection.length < DICE_PER_TURN) {
      newSelection.push(diceId);
    }

    updateDoc(doc(db, 'rooms', room!.id, 'players', user!.uid), {
      selectedDiceIds: newSelection
    });
  };

  const confirmSelection = async () => {
    const selectedDice = currentPlayer!.dice.filter(d => currentPlayer!.selectedDiceIds.includes(d.id));
    const combo = getCombination(selectedDice);

    await updateDoc(doc(db, 'rooms', room!.id, 'players', user!.uid), {
      isReady: true,
      lastCombination: combo,
      dice: currentPlayer!.dice.map(d => currentPlayer!.selectedDiceIds.includes(d.id) ? { ...d, isUsed: true } : d)
    });
  };

  useEffect(() => {
    if (!isHost || room?.phase !== 'turn_selection') return;
    if (players.every(p => p.isReady)) {
      evaluateTurn();
    }
  }, [players, isHost, room?.phase]);

  const evaluateTurn = async () => {
    const sorted = [...players].sort((a, b) => compareCombinations(b.lastCombination!, a.lastCombination!));
    const points = [6, 3, 1, 0];
    
    // Handle ties (Step 3.5)
    const scoredPlayers = players.map(p => {
      const rankIndex = sorted.findIndex(s => s.uid === p.uid);
      // Simple tie logic: if multiple have same combo, they share points
      // For now, simple rank is used.
      const turnPoints = points[rankIndex] || 0;
      return {
        ...p,
        roundScore: p.roundScore + turnPoints,
        isReady: false,
        selectedDiceIds: []
      };
    });

    for (const p of scoredPlayers) {
      await updateDoc(doc(db, 'rooms', room!.id, 'players', p.uid), {
        roundScore: p.roundScore,
        isReady: false,
        selectedDiceIds: []
      });
    }

    await updateDoc(doc(db, 'rooms', room!.id), {
      phase: 'reveal',
      message: `ผลลัพธ์ตาที่ ${room!.currentTurn}`
    });
  };

  const nextTurn = async () => {
    if (room!.currentTurn < TURNS_PER_ROUND) {
      await updateDoc(doc(db, 'rooms', room!.id), {
        currentTurn: room!.currentTurn + 1,
        phase: 'turn_selection',
        message: `ตาที่ ${room!.currentTurn + 1}: เลือกชุดลูกเต๋า 3 ลูกเพื่อแข่งขัน`
      });
    } else {
      evaluatePredictions();
    }
  };

  const evaluatePredictions = async () => {
    for (const p of players) {
      let bonus = 0;
      const score = p.roundScore;
      
      if (p.prediction === 'ZERO' && score === 0) bonus = 40;
      else if (p.prediction === 'MIN' && score >= 1 && score <= 6) bonus = score;
      else if (p.prediction === 'MORE' && score >= 7 && score <= 10) bonus = score;
      else if (p.prediction === 'MAX') {
        const isMax = players.every(other => other.roundScore <= score);
        if (isMax) bonus = score;
      }

      await updateDoc(doc(db, 'rooms', room!.id, 'players', p.uid), {
        totalScore: p.totalScore + score + bonus,
        roundScore: score + bonus,
        isReady: false
      });
    }

    await updateDoc(doc(db, 'rooms', room!.id), {
      phase: 'round_summary',
      message: `สรุปรอบที่ ${room!.currentRound}`
    });
  };

  const nextRound = async () => {
    if (room!.currentRound < ROUNDS_PER_GAME) {
      await updateDoc(doc(db, 'rooms', room!.id), {
        currentRound: room!.currentRound + 1,
        currentTurn: 1,
        phase: 'rolling',
        message: `เริ่มรอบที่ ${room!.currentRound + 1}: ทอยลูกเต๋าทั้งหมด!`
      });
      
      for (const p of players) {
        await updateDoc(doc(db, 'rooms', room!.id, 'players', p.uid), {
          dice: [
            ...Array.from({ length: 7 }).map(() => rollDice('white', false)),
            rollDice('blue', true),
            rollDice('red', true),
          ],
          isReady: false,
          roundScore: 0,
          prediction: null,
          selectedDiceIds: [],
          lastCombination: null,
        });
      }
    } else {
      await updateDoc(doc(db, 'rooms', room!.id), {
        status: 'finished',
        phase: 'game_over',
        message: 'จบเกม! ใครคือผู้ชนะ?'
      });
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(room?.code || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // --- UI ---

  if (!room) {
    return (
      <div className="min-h-screen bg-[#4a148c] text-white p-4 flex items-center justify-center font-sans">
        <div className="max-w-md w-full bg-purple-900/40 rounded-3xl border border-purple-400/20 p-8 shadow-2xl backdrop-blur-sm">
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-purple-500/20 rounded-full mb-4">
              <Dices className="w-16 h-16 text-yellow-400" />
            </div>
            <h1 className="text-4xl font-black tracking-tighter mb-2">TRIPLE DICE</h1>
            <p className="text-purple-200">Multiplayer Board Game</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-purple-300 uppercase mb-2">ชื่อของคุณ</label>
              <input 
                type="text" 
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="ใส่ชื่อเล่น..."
                className="w-full bg-purple-800/50 border border-purple-400/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-yellow-400 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={createRoom}
                disabled={loading}
                className="bg-yellow-400 hover:bg-yellow-300 text-purple-900 font-black py-4 rounded-2xl shadow-xl flex flex-col items-center justify-center gap-1 transition-transform hover:scale-105 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Plus className="w-6 h-6" />}
                สร้างห้อง
              </button>
              <button 
                onClick={() => {}} // Join UI is handled by room state now
                className="bg-purple-700 hover:bg-purple-600 text-white font-black py-4 rounded-2xl shadow-xl flex flex-col items-center justify-center gap-1 transition-transform hover:scale-105"
              >
                <LogIn className="w-6 h-6" />
                เข้าร่วม
              </button>
            </div>

            <div className="pt-4 border-t border-purple-400/20">
              <label className="block text-xs font-bold text-purple-300 uppercase mb-2">เข้าร่วมด้วยรหัสห้อง</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  placeholder="รหัส 6 หลัก..."
                  className="flex-grow bg-purple-800/50 border border-purple-400/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-yellow-400 transition-all"
                />
                <button 
                  onClick={joinRoom}
                  disabled={loading}
                  className="bg-white text-purple-900 px-4 rounded-xl font-black hover:bg-purple-100 transition-colors disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            <div className="pt-4">
              <label className="block text-xs font-bold text-purple-300 uppercase mb-2">จำนวนผู้เล่น (สำหรับสร้างห้อง)</label>
              <div className="flex justify-center gap-4">
                {[2, 3, 4].map(n => (
                  <button
                    key={n}
                    onClick={() => setPlayerCountSelect(n)}
                    className={`w-10 h-10 rounded-lg font-bold transition-all ${playerCountSelect === n ? 'bg-yellow-400 text-purple-900' : 'bg-purple-800 text-purple-300'}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#4a148c] text-white p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-yellow-400 p-2 rounded-xl">
              <Dices className="w-8 h-8 text-purple-900" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter">TRIPLE DICE</h1>
              <div className="flex items-center gap-2 text-purple-300 text-xs font-bold">
                <Users className="w-3 h-3" /> {players.length} / {room.playerCount} Players
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-purple-900/50 px-4 py-2 rounded-xl border border-purple-400/30 flex items-center gap-4">
              <div className="text-center">
                <div className="text-[10px] uppercase text-purple-300 font-bold">Room Code</div>
                <button 
                  onClick={copyCode}
                  className="text-lg font-black text-yellow-400 flex items-center gap-2 hover:text-yellow-300 transition-colors"
                >
                  {room.code} {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              {room.status === 'playing' && (
                <>
                  <div className="h-8 w-px bg-purple-400/30" />
                  <div className="text-center">
                    <div className="text-[10px] uppercase text-purple-300 font-bold">Round</div>
                    <div className="text-lg font-black">{room.currentRound}/{ROUNDS_PER_GAME}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] uppercase text-purple-300 font-bold">Turn</div>
                    <div className="text-lg font-black">{room.currentTurn}/{TURNS_PER_ROUND}</div>
                  </div>
                </>
              )}
            </div>
            <button 
              onClick={() => setShowRules(!showRules)}
              className="p-2 bg-purple-700 hover:bg-purple-600 rounded-full transition-colors"
            >
              <Info className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Rules Overlay */}
        {showRules && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-white text-gray-800 rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8 relative">
              <button 
                onClick={() => setShowRules(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <RefreshCw className="w-6 h-6 rotate-45" />
              </button>
              <h2 className="text-2xl font-bold mb-4 text-purple-800">กฎการเล่น Triple Dice</h2>
              <div className="space-y-4 text-sm leading-relaxed">
                <section>
                  <h3 className="font-bold text-purple-700 mb-1">1. อุปกรณ์</h3>
                  <p>ผู้เล่นแต่ละคนมีลูกเต๋า 9 ลูก: สีขาว 7 ลูก (เปิดเผย), สีน้ำเงิน 1 ลูก และสีแดง 1 ลูก (ความลับ)</p>
                </section>
                <section>
                  <h3 className="font-bold text-purple-700 mb-1">2. ลำดับ Combination (สูงไปต่ำ)</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Three of a Kind (ตอง):</strong> เลขเหมือนกัน 3 ลูก</li>
                    <li><strong>Straight (เรียง):</strong> เลขเรียงกัน 3 ลูก (เช่น 1-2-3)</li>
                    <li><strong>Pair (คู่):</strong> เลขเหมือนกัน 2 ลูก</li>
                    <li><strong>High Dice:</strong> แต้มสูงสุด</li>
                  </ul>
                </section>
                <section>
                  <h3 className="font-bold text-purple-700 mb-1">3. การทำคะแนน</h3>
                  <p>ในแต่ละตา ผู้เล่นเลือก 3 ลูกมาเทียบกัน ใครชนะได้คะแนนตามลำดับ (6, 3, 1, 0)</p>
                </section>
                <section>
                  <h3 className="font-bold text-purple-700 mb-1">4. การทายผล (Prediction)</h3>
                  <p>ต้นรอบต้องเลือกทายผลคะแนนรวมในรอบนั้น (3 ตา):</p>
                  <ul className="list-disc pl-5">
                    <li><strong>ZERO:</strong> ได้ 0 แต้ม → รับโบนัส 40 แต้ม</li>
                    <li><strong>MIN/MORE/MAX:</strong> ทายถูก → รับคะแนนรอบนั้นเพิ่มอีก 1 เท่า</li>
                  </ul>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="bg-purple-900/40 rounded-3xl border border-purple-400/20 p-6 md:p-10 shadow-2xl backdrop-blur-sm">
          
          {room.status === 'waiting' && (
            <div className="text-center py-12">
              {room.phase === 'setup' && !currentPlayer?.isReady ? (
                <div className="space-y-8">
                  <div className="inline-block p-4 bg-purple-500/20 rounded-full">
                    <Dices className="w-20 h-20 text-yellow-400 animate-bounce" />
                  </div>
                  <h2 className="text-3xl font-bold">ทอยเต๋าเพื่อจัดลำดับการเล่น</h2>
                  <p className="text-purple-200">ผู้ที่ได้แต้มสูงสุดจาก 3 ลูก จะได้เริ่มเล่นเป็นคนแรก</p>
                  <button
                    onClick={handleSetupRoll}
                    className="bg-yellow-400 hover:bg-yellow-300 text-purple-900 font-black px-12 py-4 rounded-2xl shadow-xl transition-transform hover:scale-105"
                  >
                    ทอยเต๋า 3 ลูก
                  </button>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="flex justify-center gap-4">
                    {players.map(p => (
                      <div key={p.uid} className="flex flex-col items-center gap-2">
                        <div className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-2xl font-black ${p.isReady ? 'bg-green-500 border-green-400' : 'bg-purple-800 border-purple-600'}`}>
                          {p.isReady ? p.setupRollValue : '?'}
                        </div>
                        <span className="text-xs font-bold">{p.name}</span>
                        {p.isReady && <CheckCircle2 className="w-4 h-4 text-green-400" />}
                      </div>
                    ))}
                  </div>
                  <h2 className="text-2xl font-bold text-yellow-400">{room.message}</h2>
                  <div className="flex items-center justify-center gap-2 text-purple-300">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>รอผู้เล่นคนอื่นให้ครบ {room.playerCount} คน...</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {room.status === 'playing' && (
            <div className="space-y-8">
              
              {/* Message Banner */}
              <div className="bg-yellow-400 text-purple-900 px-6 py-3 rounded-2xl font-black text-center text-xl shadow-lg animate-pulse">
                {room.message}
              </div>

              {/* Game Board Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Players List & Scores */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-purple-300 uppercase tracking-widest px-2">ผู้เล่น & คะแนน</h3>
                  {players.map((p, i) => (
                    <div key={p.uid} className={`p-4 rounded-2xl border transition-all ${p.uid === user?.uid ? 'bg-purple-800/80 border-yellow-400/50 shadow-lg' : 'bg-purple-900/40 border-purple-400/20'}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${p.uid === user?.uid ? 'bg-yellow-400 text-purple-900' : 'bg-purple-700 text-purple-200'}`}>
                            {i + 1}
                          </div>
                          <span className="font-bold">{p.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-purple-300 uppercase font-bold">Total Score</div>
                          <div className="text-xl font-black text-yellow-400">{p.totalScore}</div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mt-2">
                        {p.prediction && (
                          <span className="text-[10px] bg-purple-700 px-2 py-0.5 rounded text-purple-200 font-bold uppercase">Prediction: {p.prediction}</span>
                        )}
                        {p.isReady && (
                          <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1">
                            <Check className="w-3 h-3" /> Ready
                          </span>
                        )}
                      </div>

                      {room.phase === 'reveal' && p.lastCombination && (
                        <div className="mt-3 p-2 bg-black/20 rounded-lg border border-white/5">
                          <div className="text-[10px] text-purple-300 uppercase font-bold mb-1">Last Combo</div>
                          <div className="text-xs font-bold text-yellow-200">{p.lastCombination.type} ({p.lastCombination.diceValues.join('-')})</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Main Interaction Area */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Rolling Phase */}
                  {room.phase === 'rolling' && (
                    <div className="text-center py-12 bg-black/20 rounded-3xl border border-white/5">
                      <div className="flex justify-center gap-4 mb-8">
                        <Dices className="w-16 h-16 text-yellow-400 animate-spin" />
                      </div>
                      <button 
                        onClick={confirmRoll}
                        disabled={currentPlayer?.isReady}
                        className={`
                          px-8 py-3 rounded-xl font-black shadow-lg transition-transform hover:scale-105
                          ${currentPlayer?.isReady ? 'bg-gray-600 text-gray-400' : 'bg-yellow-400 text-purple-900'}
                        `}
                      >
                        {currentPlayer?.isReady ? 'รอผู้เล่นคนอื่น...' : 'ดูผลการทอย'}
                      </button>
                    </div>
                  )}

                  {/* Prediction Phase */}
                  {room.phase === 'prediction' && (
                    <div className="space-y-6">
                      <h3 className="text-center text-xl font-bold text-yellow-400">เลือกคำทายสำหรับรอบที่ {room.currentRound}</h3>
                      {currentPlayer?.isReady ? (
                        <div className="text-center py-12 bg-black/20 rounded-3xl border border-white/5">
                          <Loader2 className="w-12 h-12 text-yellow-400 animate-spin mx-auto mb-4" />
                          <p className="text-purple-200 font-bold">รอผู้เล่นคนอื่นทายผล...</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-4">
                          {PREDICTIONS.map(pred => (
                            <button
                              key={pred.id}
                              onClick={() => makePrediction(pred.id as Prediction)}
                              className="bg-purple-800/60 hover:bg-purple-700 border border-purple-400/30 p-4 rounded-2xl text-left transition-all hover:scale-[1.02] group"
                            >
                              <div className="text-xl font-black text-yellow-400 mb-1 group-hover:scale-110 transition-transform">{pred.label}</div>
                              <div className="text-xs text-purple-200 mb-2">{pred.desc}</div>
                              <div className="text-[10px] font-bold text-green-400 uppercase">รางวัล: {pred.reward}</div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Turn Selection Phase */}
                  {room.phase === 'turn_selection' && (
                    <div className="space-y-8">
                      {currentPlayer?.isReady ? (
                        <div className="text-center py-12 bg-black/20 rounded-3xl border border-white/5">
                          <Loader2 className="w-12 h-12 text-yellow-400 animate-spin mx-auto mb-4" />
                          <p className="text-purple-200 font-bold">รอผู้เล่นคนอื่นเลือกชุดลูกเต๋า...</p>
                        </div>
                      ) : (
                        <>
                          <div className="bg-black/20 p-6 rounded-3xl border border-white/5">
                            <h3 className="text-sm font-bold text-purple-300 uppercase mb-4">ลูกเต๋าที่เหลืออยู่ของคุณ</h3>
                            <div className="flex flex-wrap gap-4 justify-center">
                              {currentPlayer?.dice.filter(d => !d.isUsed).map(dice => (
                                <button
                                  key={dice.id}
                                  onClick={() => toggleDiceSelection(dice.id)}
                                  className={`
                                    transition-all transform hover:scale-110
                                    ${currentPlayer?.selectedDiceIds.includes(dice.id) ? 'ring-4 ring-yellow-400 scale-110' : ''}
                                  `}
                                >
                                  <DiceIcon value={dice.value} color={dice.color} isSecret={dice.isSecret} />
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-col items-center gap-4">
                            <div className="text-sm font-bold text-purple-200">
                              เลือกแล้ว: <span className="text-yellow-400 text-xl">{currentPlayer?.selectedDiceIds.length} / {DICE_PER_TURN}</span>
                            </div>
                            <button
                              disabled={currentPlayer?.selectedDiceIds.length !== DICE_PER_TURN}
                              onClick={confirmSelection}
                              className={`
                                px-12 py-4 rounded-2xl font-black text-xl shadow-xl transition-all
                                ${currentPlayer?.selectedDiceIds.length === DICE_PER_TURN 
                                  ? 'bg-yellow-400 text-purple-900 hover:scale-105' 
                                  : 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-50'}
                              `}
                            >
                              ยืนยันชุดลูกเต๋า
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Reveal Phase */}
                  {room.phase === 'reveal' && (
                    <div className="space-y-8">
                      <div className="grid grid-cols-2 gap-6">
                        {players.map(p => (
                          <div key={p.uid} className="bg-black/20 p-4 rounded-2xl border border-white/5 flex flex-col items-center">
                            <div className="text-xs font-bold text-purple-300 mb-3 uppercase">{p.name}</div>
                            <div className="flex gap-2 mb-4">
                              {p.lastCombination?.diceValues.map((v, idx) => (
                                <DiceIcon key={idx} value={v} color="white" isSecret={false} />
                              ))}
                            </div>
                            <div className="text-sm font-black text-yellow-400">{p.lastCombination?.type}</div>
                          </div>
                        ))}
                      </div>
                      {isHost && (
                        <button
                          onClick={nextTurn}
                          className="w-full bg-yellow-400 hover:bg-yellow-300 text-purple-900 font-black py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2"
                        >
                          {room.currentTurn < TURNS_PER_ROUND ? 'ตาต่อไป' : 'สรุปรอบ'} <ChevronRight className="w-6 h-6" />
                        </button>
                      )}
                      {!isHost && (
                        <div className="text-center p-4 bg-purple-800/40 rounded-xl border border-white/5 text-purple-200 font-bold">
                          รอโฮสต์กดเริ่มตาถัดไป...
                        </div>
                      )}
                    </div>
                  )}

                  {/* Round Summary Phase */}
                  {room.phase === 'round_summary' && (
                    <div className="text-center space-y-8 py-6">
                      <div className="inline-block p-4 bg-yellow-400/20 rounded-full">
                        <Trophy className="w-16 h-16 text-yellow-400" />
                      </div>
                      <h2 className="text-3xl font-black">สรุปรอบที่ {room.currentRound}</h2>
                      <div className="max-w-md mx-auto space-y-3">
                        {players.map(p => (
                          <div key={p.uid} className="flex items-center justify-between bg-purple-800/40 p-4 rounded-xl border border-white/5">
                            <span className="font-bold">{p.name}</span>
                            <span className="text-2xl font-black text-yellow-400">+{p.roundScore}</span>
                          </div>
                        ))}
                      </div>
                      {isHost && (
                        <button
                          onClick={nextRound}
                          className="bg-yellow-400 hover:bg-yellow-300 text-purple-900 px-12 py-4 rounded-2xl font-black text-xl shadow-xl transition-transform hover:scale-105"
                        >
                          {room.currentRound < ROUNDS_PER_GAME ? 'เริ่มรอบถัดไป' : 'ดูผลลัพธ์สุดท้าย'}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Game Over Phase */}
                  {room.phase === 'game_over' && (
                    <div className="text-center space-y-8 py-12">
                      <div className="relative inline-block">
                        <Trophy className="w-32 h-32 text-yellow-400 animate-pulse" />
                        <div className="absolute -top-4 -right-4 bg-red-500 text-white px-4 py-1 rounded-full font-black rotate-12 shadow-lg">WINNER!</div>
                      </div>
                      <h2 className="text-5xl font-black text-white">จบเกม!</h2>
                      
                      <div className="max-w-md mx-auto space-y-4">
                        {[...players].sort((a, b) => b.totalScore - a.totalScore).map((p, idx) => (
                          <div key={p.uid} className={`flex items-center justify-between p-6 rounded-3xl border ${idx === 0 ? 'bg-yellow-400 text-purple-900 border-yellow-500 shadow-2xl scale-110' : 'bg-purple-900/60 border-white/10'}`}>
                            <div className="flex items-center gap-4">
                              <span className="text-2xl font-black opacity-50">#{idx + 1}</span>
                              <span className="text-xl font-bold">{p.name}</span>
                            </div>
                            <span className="text-3xl font-black">{p.totalScore}</span>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => setRoom(null)}
                        className="mt-8 bg-white hover:bg-purple-100 text-purple-900 px-12 py-4 rounded-2xl font-black text-xl shadow-xl transition-transform hover:scale-105 flex items-center justify-center gap-2 mx-auto"
                      >
                        <RefreshCw className="w-6 h-6" /> กลับหน้าหลัก
                      </button>
                    </div>
                  )}

                </div>
              </div>

              {/* Player's Private Area (Always visible for Player 1) */}
              {room.status === 'playing' && room.phase !== 'game_over' && room.phase !== 'round_summary' && (
                <div className="mt-12 pt-8 border-t border-purple-400/20">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-purple-300 uppercase tracking-widest flex items-center gap-2">
                      <Eye className="w-4 h-4" /> ข้อมูลส่วนตัวของคุณ
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-purple-800/40 p-4 rounded-2xl border border-white/5">
                      <div className="text-[10px] text-purple-300 uppercase font-bold mb-3">ลูกเต๋าลับ (Secret Dice)</div>
                      <div className="flex gap-4">
                        {currentPlayer?.dice.filter(d => d.isSecret && !d.isUsed).map(d => (
                          <div key={d.id} className="flex flex-col items-center gap-1">
                            <DiceIcon value={d.value} color={d.color} isSecret={true} />
                            <span className="text-[8px] font-bold uppercase opacity-50">{d.color}</span>
                          </div>
                        ))}
                        {currentPlayer?.dice.filter(d => d.isSecret && !d.isUsed).length === 0 && (
                          <div className="text-xs text-purple-400 italic">ใช้ไปหมดแล้ว</div>
                        )}
                      </div>
                    </div>
                    <div className="bg-purple-800/40 p-4 rounded-2xl border border-white/5">
                      <div className="text-[10px] text-purple-300 uppercase font-bold mb-3">คำทายของคุณ (Prediction)</div>
                      {currentPlayer?.prediction ? (
                        <div>
                          <div className="text-xl font-black text-yellow-400">{currentPlayer.prediction}</div>
                          <div className="text-[10px] text-purple-200">{PREDICTIONS.find(pr => pr.id === currentPlayer.prediction)?.desc}</div>
                        </div>
                      ) : (
                        <div className="text-xs text-purple-400 italic">ยังไม่ได้เลือก</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-purple-300/50 text-xs font-medium">
          Triple Dice Game • Based on Devil Plan 2 Rules
        </div>

      </div>
    </div>
  );
}

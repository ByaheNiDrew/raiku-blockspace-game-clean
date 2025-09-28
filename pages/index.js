import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Howl } from "howler";

export default function Home() {
  const [username, setUsername] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [credits, setCredits] = useState(10);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [slots, setSlots] = useState(["Slot 1", "Slot 2", "Slot 3"]);
  const [leaderboard, setLeaderboard] = useState([]);

  // Load leaderboard from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("leaderboard")) || [];
    setLeaderboard(saved);
  }, []);

  // Sounds
  const clickSound = new Howl({ src: ["/sounds/click.mp3"] });
  const successSound = new Howl({ src: ["/sounds/success.mp3"] });
  const failSound = new Howl({ src: ["/sounds/fail.mp3"] });

  const handleUsernameSubmit = () => {
    if (username.trim() !== "") {
      setSubmitted(true);
    }
  };

  const playRound = (type) => {
    if (credits <= 0) return;

    clickSound.play();

    if (type === "free") {
      setMessage("Free auction executed. No credits gained or lost.");
      updateSlot("FREE ✅", "gray");
      return;
    }

    let success = Math.random() > (type === "jit" ? 0.3 : 0.5);

    if (success) {
      successSound.play();
      setMessage(
        type === "jit"
          ? "JiT success! Your tx executed instantly."
          : "AoT success! Reserved a future slot."
      );
      setCredits((prev) => prev + 1);
      setScore((prev) => prev + 1);
      updateSlot("SUCCESS ✅", "green");
    } else {
      failSound.play();
      setMessage(
        type === "jit"
          ? "JiT failed! Congestion ate your tx."
          : "AoT failed! Slot reservation was lost."
      );
      setCredits((prev) => prev - 5);
      updateSlot("FAIL ❌", "red");
    }

    if (credits - 5 <= 0) {
      setTimeout(() => {
        setCredits(0);
        setGameOver(true);
        updateLeaderboard();
      }, 500);
    }
  };

  const updateSlot = (result, color) => {
    const newSlots = [...slots];
    const randomIndex = Math.floor(Math.random() * newSlots.length);
    newSlots[randomIndex] = result;
    setSlots(newSlots);

    setTimeout(() => {
      setSlots(["Slot 1", "Slot 2", "Slot 3"]);
    }, 2000);
  };

  const updateLeaderboard = () => {
    let newBoard = [...leaderboard, { name: username, score }];
    newBoard.sort((a, b) => b.score - a.score);
    newBoard = newBoard.slice(0, 5);
    setLeaderboard(newBoard);
    localStorage.setItem("leaderboard", JSON.stringify(newBoard));
  };

  const restartGame = () => {
    setCredits(10);
    setScore(0);
    setMessage("");
    setGameOver(false);
    setSlots(["Slot 1", "Slot 2", "Slot 3"]);
  };

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Main Game Section */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <h1 className="text-3xl font-bold mb-6">Raiku Blockspace Game</h1>

        {!submitted ? (
          <div className="flex flex-col items-center">
            <input
              type="text"
              placeholder="Enter your username..."
              className="p-3 rounded-lg border border-gray-400 bg-gray-800 text-white placeholder-gray-400 mb-4 w-64 text-center"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <button
              onClick={handleUsernameSubmit}
              className="bg-blue-600 px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Start Game
            </button>
            <p className="mt-4 text-gray-400 text-sm text-center max-w-md">
              Instructions:  
              You start with <strong>10 credits</strong>.  
              Choose JiT (Just-in-Time), AoT (Ahead-of-Time), or Free.  
              JiT = higher chance, small reward.  
              AoT = lower chance, bigger risk.  
              Free = always success, no reward.  
              Lose all credits → Game Over!
            </p>
          </div>
        ) : (
          <div className="text-center">
            <h2 className="text-xl mb-2">Player: {username}</h2>
            <p className="mb-2">Credits: {credits}</p>
            <p className="mb-4">Score: {score}</p>

            {!gameOver ? (
              <>
                <div className="flex gap-4 justify-center mb-4">
                  <button
                    onClick={() => playRound("jit")}
                    className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    JiT Auction
                  </button>
                  <button
                    onClick={() => playRound("aot")}
                    className="bg-purple-600 px-4 py-2 rounded-lg hover:bg-purple-700"
                  >
                    AoT Auction
                  </button>
                  <button
                    onClick={() => playRound("free")}
                    className="bg-gray-600 px-4 py-2 rounded-lg hover:bg-gray-700"
                  >
                    Free Auction
                  </button>
                </div>

                {/* Slot machine style simulation */}
                <div className="h-40 w-80 border-2 border-dashed border-gray-600 flex justify-around items-center mb-4">
                  {slots.map((slot, index) => (
                    <motion.div
                      key={index}
                      animate={{ y: [0, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="w-20 h-20 flex items-center justify-center border border-gray-500 rounded-lg"
                    >
                      <p className="font-bold">{slot}</p>
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              <button
                onClick={restartGame}
                className="bg-red-600 px-6 py-2 rounded-lg hover:bg-red-700"
              >
                Restart Game
              </button>
            )}

            <p className="mt-4">{message}</p>
          </div>
        )}
      </div>

      {/* Leaderboard Sidebar */}
      <div className="w-64 border-l border-gray-700 p-4">
        <h2 className="text-lg font-bold mb-2">🏆 Leaderboard</h2>
        {leaderboard.length === 0 ? (
          <p className="text-gray-500">No scores yet</p>
        ) : (
          <ul className="space-y-1">
            {leaderboard.map((entry, i) => (
              <li
                key={i}
                className="flex justify-between bg-gray-800 p-2 rounded"
              >
                <span>{entry.name}</span>
                <span>{entry.score}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

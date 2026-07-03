import { useState, useEffect } from "react";
import { genTicket, sum } from "./help.js";
import Ticket from "./Ticket";

export default function Lottery() {
    const [n, setN] = useState(3);
    const [ticket, setTicket] = useState(genTicket(3));
    const [rule, setRule] = useState("sum17"); // sum17, allSame, has7, sumEven
    const [hackEnabled, setHackEnabled] = useState(false);
    const [history, setHistory] = useState([]);
    
    // Check if the current ticket satisfies the selected winning rule
    const checkWinning = (t, currentRule) => {
        if (!t || t.length === 0) return false;
        switch (currentRule) {
            case "sum17":
                return sum(t) === 17;
            case "allSame":
                return t.every(val => val === t[0]);
            case "has7":
                return t.includes(7);
            case "sumEven":
                return sum(t) % 2 === 0;
            default:
                return sum(t) === 17;
        }
    };

    const isWinning = checkWinning(ticket, rule);

    const buyTicket = () => {
        let newTicket;
        if (hackEnabled) {
            // Secret trick: keep generating tickets until we get a winning one!
            let attempts = 0;
            do {
                newTicket = genTicket(n);
                attempts++;
            } while (!checkWinning(newTicket, rule) && attempts < 10000);
        } else {
            newTicket = genTicket(n);
        }
        setTicket(newTicket);
        
        // Add to history
        setHistory(prev => [
            { ticket: newTicket, win: checkWinning(newTicket, rule), time: new Date().toLocaleTimeString() },
            ...prev.slice(0, 4)
        ]);
    };

    // Recalculate ticket when size changes
    useEffect(() => {
        setTicket(genTicket(n));
    }, [n]);

    // Calculate approximate winning probability
    const getProbability = () => {
        if (rule === "sumEven") return "50.00%";
        if (rule === "has7") {
            const prob = 1 - Math.pow(0.9, n);
            return `${(prob * 100).toFixed(2)}%`;
        }
        if (rule === "allSame") {
            const prob = 1 / Math.pow(10, n - 1);
            return `${(prob * 100).toFixed(2)}%`;
        }
        if (rule === "sum17") {
            // Count total matching combinations out of 10^n
            let matchCount = 0;
            const total = Math.pow(10, n);
            // Quick simulation for sum
            for (let i = 0; i < Math.min(total, 50000); i++) {
                let tempSum = 0;
                let num = i;
                for (let j = 0; j < n; j++) {
                    tempSum += num % 10;
                    num = Math.floor(num / 10);
                }
                if (tempSum === 17) matchCount++;
            }
            const simulatedProb = n <= 4 ? (matchCount / Math.min(total, 50000)) : 0.08;
            return `${(simulatedProb * 100).toFixed(2)}%`;
        }
        return "Unknown";
    };

    const getRuleDescription = () => {
        switch (rule) {
            case "sum17": return "Sum of all digits must be exactly 17";
            case "allSame": return "All digits on the ticket must be identical";
            case "has7": return "Ticket must contain at least one digit 7";
            case "sumEven": return "Sum of all digits must be an even number";
            default: return "";
        }
    };

    return (
        <div className="lottery-card">
            <header className="lottery-header">
                <h1>✨ Mega Lottery ✨</h1>
                <p className="subtitle">Test your luck or use secret tricks to win!</p>
            </header>

            {/* Game Setup Section */}
            <div className="controls-grid">
                <div className="control-group">
                    <label>Ticket Size ({n} digits):</label>
                    <div className="button-group">
                        {[2, 3, 4].map(size => (
                            <button 
                                key={size} 
                                className={`btn-pill ${n === size ? 'active' : ''}`}
                                onClick={() => setN(size)}
                            >
                                {size}D
                            </button>
                        ))}
                    </div>
                </div>

                <div className="control-group">
                    <label>Winning Rule:</label>
                    <select 
                        value={rule} 
                        onChange={(e) => setRule(e.target.value)}
                        className="rule-select"
                    >
                        <option value="sum17">Sum is 17</option>
                        <option value="allSame">All Digits Same</option>
                        <option value="has7">Lucky 7 (Contains 7)</option>
                        <option value="sumEven">Sum is Even</option>
                    </select>
                </div>
            </div>

            {/* Main Ticket Display */}
            <div className="ticket-section">
                <div className="rule-info">🏆 Goal: {getRuleDescription()}</div>
                <Ticket ticket={ticket} />
                
                <div className="ticket-stats">
                    <span>Ticket Sum: <strong>{sum(ticket)}</strong></span>
                    <span>Win Chance: <strong>{getProbability()}</strong></span>
                </div>

                <button 
                    onClick={buyTicket} 
                    className={`btn-primary ${isWinning ? 'glow-button' : ''}`}
                >
                    🎟️ Buy New Ticket
                </button>
            </div>

            {/* Winner Notification */}
            {isWinning ? (
                <div className="winning-banner animate-bounce">
                    <h2>🎉 YOU WON THE LOTTERY! 🎉</h2>
                    <p>Congratulations, your ticket is a winning combination!</p>
                </div>
            ) : (
                <div className="losing-banner">
                    <p>❌ Not a winner. Keep trying! ❌</p>
                </div>
            )}

            {/* Tricks and Secrets Section */}
            <div className="tricks-section">
                <h3>💡 Tricks & Secret Tools</h3>
                <div className="trick-item">
                    <div className="trick-desc">
                        <strong>Secret Trick: Luck Optimizer (Hack)</strong>
                        <p>Inject a loaded dice into the generation algorithm to guarantee a win.</p>
                    </div>
                    <label className="switch">
                        <input 
                            type="checkbox" 
                            checked={hackEnabled} 
                            onChange={(e) => setHackEnabled(e.target.checked)} 
                        />
                        <span className="slider round"></span>
                    </label>
                </div>
            </div>

            {/* History Section */}
            {history.length > 0 && (
                <div className="history-section">
                    <h3>Recent Tickets</h3>
                    <ul className="history-list">
                        {history.map((h, i) => (
                            <li key={i} className={`history-item ${h.win ? 'win' : ''}`}>
                                <span>[{h.ticket.join(", ")}]</span>
                                <span>Sum: {sum(h.ticket)}</span>
                                <span>{h.win ? "🏆 Won" : "❌ Lost"}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
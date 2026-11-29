import React, { useState, useEffect } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { RotateCcw, Sparkles } from 'lucide-react';

const SUITS = [
  { name: 'hearts', symbol: '♥', color: '#FF3366' },
  { name: 'diamonds', symbol: '♦', color: '#FF3366' },
  { name: 'clubs', symbol: '♣', color: '#FFFFFF' },
  { name: 'spades', symbol: '♠', color: '#FFFFFF' },
];

const VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const SolitaireGame = () => {
  const [stock, setStock] = useState([]);
  const [waste, setWaste] = useState([]);
  const [foundations, setFoundations] = useState([[], [], [], []]); // 4 foundations
  const [tableau, setTableau] = useState([[], [], [], [], [], [], []]); // 7 columns
  const [selectedCard, setSelectedCard] = useState(null); // { source: 'waste' | 'tableau', colIdx, cardIdx }
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);

  const initGame = () => {
    // Generate standard 52 cards
    const deck = [];
    SUITS.forEach((suit) => {
      VALUES.forEach((val, vIdx) => {
        deck.push({
          suit: suit.symbol,
          suitColor: suit.color,
          value: val,
          rank: vIdx + 1,
          faceUp: false,
          id: `${val}-${suit.symbol}`,
        });
      });
    });

    // Shuffle deck
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    // Deal 7 tableau piles
    const newTableau = [[], [], [], [], [], [], []];
    for (let c = 0; c < 7; c++) {
      for (let r = 0; r <= c; r++) {
        const card = deck.pop();
        if (r === c) card.faceUp = true;
        newTableau[c].push(card);
      }
    }

    setTableau(newTableau);
    setStock(deck);
    setWaste([]);
    setFoundations([[], [], [], []]);
    setSelectedCard(null);
    setMoves(0);
    setIsWon(false);
    playSound('click');
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleStockClick = () => {
    if (stock.length > 0) {
      const nextCard = { ...stock[stock.length - 1], faceUp: true };
      setStock((prev) => prev.slice(0, -1));
      setWaste((prev) => [...prev, nextCard]);
      setMoves((m) => m + 1);
      playSound('flip');
    } else {
      // Recycle waste into stock (face down)
      const recycled = waste.map((c) => ({ ...c, faceUp: false })).reverse();
      setStock(recycled);
      setWaste([]);
      playSound('pop');
    }
  };

  const handleWasteCardClick = () => {
    if (waste.length === 0) return;
    setSelectedCard({ source: 'waste', card: waste[waste.length - 1] });
    playSound('click');
  };

  const handleFoundationClick = (fIdx) => {
    if (!selectedCard) return;
    const { source, card, colIdx } = selectedCard;
    const pile = foundations[fIdx];
    const topCard = pile[pile.length - 1];

    // Foundation rule: Ace starts pile, then rank + 1 of same suit
    const canPlace =
      (!topCard && card.rank === 1) ||
      (topCard && topCard.suit === card.suit && card.rank === topCard.rank + 1);

    if (canPlace) {
      const nextFoundations = foundations.map((f, i) =>
        i === fIdx ? [...f, card] : f
      );
      setFoundations(nextFoundations);

      // Remove from source
      if (source === 'waste') {
        setWaste((prev) => prev.slice(0, -1));
      } else if (source === 'tableau') {
        const nextCol = [...tableau[colIdx]];
        nextCol.pop();
        if (nextCol.length > 0) nextCol[nextCol.length - 1].faceUp = true;
        setTableau((prev) => prev.map((c, i) => (i === colIdx ? nextCol : c)));
      }

      setSelectedCard(null);
      setMoves((m) => m + 1);
      playSound('move');

      // Check win: all 52 cards in foundations
      const total = nextFoundations.reduce((acc, f) => acc + f.length, 0);
      if (total === 52) {
        setIsWon(true);
        playSound('victory');
      }
    }
  };

  const handleTableauClick = (colIdx) => {
    const col = tableau[colIdx];
    const topCard = col[col.length - 1];

    if (!selectedCard) {
      if (topCard && topCard.faceUp) {
        setSelectedCard({ source: 'tableau', card: topCard, colIdx });
        playSound('click');
      }
      return;
    }

    // Attempting to move selectedCard to colIdx
    const { source, card, colIdx: srcColIdx } = selectedCard;
    if (source === 'tableau' && srcColIdx === colIdx) {
      setSelectedCard(null);
      return;
    }

    // Tableau rule: King on empty, or opposite color with rank - 1
    const canPlace =
      (!topCard && card.rank === 13) ||
      (topCard &&
        topCard.faceUp &&
        topCard.suitColor !== card.suitColor &&
        topCard.rank === card.rank + 1);

    if (canPlace) {
      const nextTableau = tableau.map((c) => [...c]);
      nextTableau[colIdx].push(card);

      if (source === 'waste') {
        setWaste((prev) => prev.slice(0, -1));
      } else if (source === 'tableau') {
        nextTableau[srcColIdx].pop();
        if (nextTableau[srcColIdx].length > 0) {
          nextTableau[srcColIdx][nextTableau[srcColIdx].length - 1].faceUp = true;
        }
      }

      setTableau(nextTableau);
      setSelectedCard(null);
      setMoves((m) => m + 1);
      playSound('move');
    } else {
      setSelectedCard(null);
    }
  };

  const renderCard = (card, isSelected = false) => {
    if (!card) return null;
    if (!card.faceUp) {
      return (
        <div
          className="rounded-2 d-flex align-items-center justify-content-center"
          style={{
            width: '46px',
            height: '66px',
            backgroundColor: '#0D2042',
            border: '2px solid rgba(57,139,255,0.4)',
            boxShadow: '0 3px 6px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{ width: '24px', height: '36px', border: '1px dashed rgba(57,139,255,0.3)', borderRadius: '4px' }} />
        </div>
      );
    }

    return (
      <div
        className="rounded-2 d-flex flex-column justify-content-between p-1 unselectable cursor-pointer"
        style={{
          width: '46px',
          height: '66px',
          backgroundColor: '#FFFFFF',
          color: card.suitColor,
          border: isSelected ? '2px solid #00E5FF' : '1px solid #CCC',
          boxShadow: isSelected ? '0 0 12px #00E5FF' : '0 3px 8px rgba(0,0,0,0.4)',
          transform: isSelected ? 'translateY(-4px)' : 'none',
          transition: 'all 0.15s ease',
        }}
      >
        <span className="fw-bold lh-1" style={{ fontSize: '0.75rem' }}>{card.value}</span>
        <span className="text-center lh-1" style={{ fontSize: '1.2rem' }}>{card.suit}</span>
        <span className="fw-bold text-end lh-1" style={{ fontSize: '0.75rem' }}>{card.value}</span>
      </div>
    );
  };

  return (
    <GameShell
      title="Klondike Solitaire"
      subtitle="Classic Solitary Relaxation"
      theme="midnight"
      score={`Moves: ${moves}`}
      onRestart={initGame}
    >
      <div className="d-flex flex-column align-items-center gap-4 w-100" style={{ maxWidth: '480px' }}>
        {isWon && (
          <div className="alert alert-success d-flex align-items-center gap-2 py-2 px-4 rounded-pill">
            <Sparkles size={20} />
            <span className="fw-bold">Victory! All cards placed in Foundations!</span>
          </div>
        )}

        {/* Top Piles: Stock, Waste, and 4 Foundations */}
        <div className="d-flex justify-content-between w-100 px-2">
          {/* Stock & Waste */}
          <div className="d-flex gap-2">
            <div onClick={handleStockClick} className="cursor-pointer">
              {stock.length > 0 ? (
                renderCard({ faceUp: false })
              ) : (
                <div
                  className="rounded-2 d-flex align-items-center justify-content-center"
                  style={{ width: '46px', height: '66px', border: '1px dashed #398BFF', color: '#398BFF' }}
                >
                  <RotateCcw size={16} />
                </div>
              )}
            </div>

            <div onClick={handleWasteCardClick} className="cursor-pointer">
              {waste.length > 0 ? (
                renderCard(waste[waste.length - 1], selectedCard?.source === 'waste')
              ) : (
                <div style={{ width: '46px', height: '66px', border: '1px dashed rgba(255,255,255,0.15)', borderRadius: '6px' }} />
              )}
            </div>
          </div>

          {/* 4 Foundations */}
          <div className="d-flex gap-2">
            {foundations.map((pile, fIdx) => (
              <div
                key={fIdx}
                onClick={() => handleFoundationClick(fIdx)}
                className="cursor-pointer"
              >
                {pile.length > 0 ? (
                  renderCard(pile[pile.length - 1])
                ) : (
                  <div
                    className="rounded-2 d-flex align-items-center justify-content-center"
                    style={{
                      width: '46px',
                      height: '66px',
                      border: '1px dashed rgba(57,139,255,0.35)',
                      color: 'rgba(57,139,255,0.4)',
                    }}
                  >
                    ★
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 7 Tableau Columns */}
        <div className="d-flex justify-content-between w-100 px-2 pt-2">
          {tableau.map((col, colIdx) => (
            <div
              key={colIdx}
              onClick={() => handleTableauClick(colIdx)}
              className="d-flex flex-column align-items-center cursor-pointer"
              style={{ minHeight: '220px', width: '50px' }}
            >
              {col.length === 0 ? (
                <div
                  className="rounded-2"
                  style={{ width: '46px', height: '66px', border: '1px dashed rgba(255,255,255,0.1)' }}
                />
              ) : (
                col.map((card, rIdx) => (
                  <div
                    key={card.id || rIdx}
                    style={{
                      marginTop: rIdx === 0 ? '0px' : '-44px',
                      zIndex: rIdx,
                    }}
                  >
                    {renderCard(
                      card,
                      selectedCard?.source === 'tableau' &&
                        selectedCard?.colIdx === colIdx &&
                        rIdx === col.length - 1
                    )}
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

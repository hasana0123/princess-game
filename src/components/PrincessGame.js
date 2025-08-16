
"use client";
import { useEffect, useRef, useState } from "react";
import Confetti from "react-confetti";
import { Howl } from "howler";
import styles from "./PrincessGame.module.scss";

export default function PrincessGame() {
  const canvasRef = useRef(null);

  const [gameStarted, setGameStarted] = useState(false);
  const [level, setLevel] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [win, setWin] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  const music = useRef(null);
  const gravity = 1.2;
  const hitCooldown = 500;

  const enemySpeed = 1;

  const levels = [
    { enemies: [{ x: 400, y: 220, health: 1, dx: 0 }] },
    { enemies: [{ x: 300, y: 220, health: 1, dx: enemySpeed }] },
    {
      enemies: [
        { x: 250, y: 220, health: 1, dx: enemySpeed },
        { x: 450, y: 220, health: 1, dx: -enemySpeed },
      ],
    },
  ];

  const princessRef = useRef({
    x: 50,
    y: 220,
    dy: 0,
    health: 3,
    jumping: false,
    attacking: false,
  });
  const enemiesRef = useRef([]);

  useEffect(() => {
    if (!gameStarted) return;
    music.current = new Howl({
      src: ["/music.mp3"],
      loop: true,
      volume: 0.3,
    });
    music.current.play();
    return () => music.current.stop();
  }, [gameStarted]);

  const startGame = () => {
    setGameStarted(true);
    restartLevel(level);
  };

  const restartLevel = (lvl = level) => {
    enemiesRef.current = levels[lvl - 1].enemies.map((e) => ({
      ...e,
      lastHit: 0,
    }));
    princessRef.current = {
      x: 50,
      y: 220,
      dy: 0,
      health: 3,
      jumping: false,
      attacking: false,
    };
    setDoorOpen(false);
    setTransitioning(false);
    setGameOver(false);
  };

  const nextLevel = () => {
    if (level === levels.length) {
      setWin(true);
      return;
    }
    const next = level + 1;
    setLevel(next);
    restartLevel(next);
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (!gameStarted || gameOver || win) return;
      const p = princessRef.current;

      if (e.key === "ArrowRight") p.x += 20;
      if (e.key === "ArrowLeft") p.x -= 20;
      if (e.key === "ArrowUp" && !p.jumping) {
        p.dy = -15;
        p.jumping = true;
      }
      if (e.key === " ") {
        p.attacking = true;
        setTimeout(() => {
          p.attacking = false;
        }, 300);

        enemiesRef.current.forEach((enemy) => {
          if (enemy.health > 0 && Math.abs(p.x - enemy.x) < 60) {
            enemy.health -= 1;
            if (enemy.health <= 0) setDoorOpen(true);
          }
        });
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [gameStarted, gameOver, win]);

  useEffect(() => {
    if (!gameStarted) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const bg = new Image();
    bg.src = "/background.jpg";
    const princessImg = new Image();
    princessImg.src = "/princess.webp";
    const enemyImg = new Image();
    enemyImg.src = "/enemy.webp";
    const doorImg = new Image();
    doorImg.src = "/door.png";

    const draw = () => {
      if (gameOver || win) return;

      ctx.clearRect(0, 0, 800, 300);
      ctx.drawImage(bg, 0, 0, 800, 300);

      const p = princessRef.current;

      p.dy += gravity;
      p.y += p.dy;
      if (p.y > 220) {
        p.y = 220;
        p.dy = 0;
        p.jumping = false;
      }

      const now = Date.now();

      enemiesRef.current.forEach((e) => {
        if (e.dx) {
          e.x += e.dx;
          if (e.x < 0) e.dx *= -1;
          if (e.x > 740) e.dx *= -1;
        }
        if (e.health <= 0) return;

        const ex1 = e.x + 10,
          ex2 = e.x + 50;
        const ey1 = e.y + 20,
          ey2 = e.y + 80;
        const px1 = p.x,
          px2 = p.x + 60;
        const py1 = p.y,
          py2 = p.y + 80;

        if (px1 < ex2 && px2 > ex1 && py2 > ey1 && py1 < ey2) {
          if (!p.attacking && now - e.lastHit > hitCooldown) {
            p.health -= 1;
            e.lastHit = now;
            if (p.health <= 0) setGameOver(true);
          }
        }
      });

      ctx.drawImage(princessImg, p.x, p.y, 60, 80);

      ctx.fillStyle = "red";
      ctx.fillRect(p.x, p.y - 10, 60, 5);
      ctx.fillStyle = "pink";
      ctx.fillRect(p.x, p.y - 10, 60 * (p.health / 3), 5);

      enemiesRef.current.forEach((e) => {
        if (e.health > 0) ctx.drawImage(enemyImg, e.x, e.y, 60, 80);
      });

      ctx.drawImage(doorImg, 700, 200, 80, 100);
      if (doorOpen) {
        ctx.fillStyle = "gold";
        ctx.fillRect(720, 210, 40, 80);
      }

      if (doorOpen && p.x > 700 && !transitioning) {
        setTransitioning(true);
        setTimeout(() => nextLevel(), 100);
      }

      requestAnimationFrame(draw);
    };

    draw();
  }, [gameStarted, gameOver, win, doorOpen, transitioning]);

  return (
    <div className={styles.wrapper}>
      <h1>🎀 Princess Adventure — Level {level} 🎀</h1>

      {!gameStarted && (
        <button className={styles.playBtn} onClick={startGame}>
          🎮 Play
        </button>
      )}

      {gameStarted && (
        <div style={{ position: "relative" }}>
          <canvas ref={canvasRef} width={800} height={300}></canvas>

          {/* Instructions below the canvas */}
          <div className={styles.instructions}>
            <h3>🎮 Controls:</h3>
            <ul>
              <li>Arrow Right → Move Right</li>
              <li>Arrow Left → Move Left</li>
              <li>Arrow Up → Jump</li>
              <li>Space → Attack</li>
              <li>Move, Kill the enemy and enter the door to your knight!!
                Hwaiting!!!
              </li>
            </ul>
          </div>

          {gameOver && (
            <div className={styles.overlay}>
              <div className={styles.popup}>
                <h2>💔 You Lost! 💔</h2>
                <button onClick={() => restartLevel(level)}>Restart Level</button>
              </div>
            </div>
          )}

          {win && (
            <div className={styles.overlay}>
              <div className={styles.popup}>
                <Confetti
                  width={window.innerWidth}
                  height={window.innerHeight}
                  style={{ position: "absolute", top: 0, left: 0, zIndex: 0 }}
                />
                <h2 style={{ position: "relative", zIndex: 1 }}>
                    Haha 🥔 Potato! There is no Knight <br>
                    </br>
                    It's just you, me and this damn world 🌏️ against us! <br></br>
                    But... 
                    <a href="https://www.youtube.com/watch?v=LjhCEhWiKXk&list=RDLjhCEhWiKXk&start_radio=1&ab_channel=BrunoMars"> Learn More</a> <br></br>
                  ✨ Happy Birthday Runchi 👸💖 ✨ <br />
                  You're the strongest girl!!!!
                </h2>
                <button
                  style={{ position: "relative", zIndex: 1 }}
                  onClick={() => {
                    const firstLevel = 1;
                    setLevel(firstLevel);
                    restartLevel(firstLevel);
                    setWin(false);
                  }}
                >
                  Play Again
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

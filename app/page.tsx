"use client";

import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { HOME_PHOTOS, QUESTIONS } from "./questions";

const LOGO_ABREU = "/assist-card/logos/logo-abreu-branca-trim.png";
const LOGO_AC = "/assist-card/logos/logo-ac-branca-trim.png";
const LOGO_ARENA = "/assist-card/logos/logo-arena-abreu-trim.png";
const QR_CODE = "/assist-card/qr-code.png";
const RESULT_PHOTO = "/assist-card/turquia-1.jpg";

const FEEDBACK_MS = 2600;
const HOME_SLIDE_MS = 6000;
const IDLE_QUIZ_MS = 90000;
const IDLE_RESULT_MS = 60000;

const BRAND_COLORS = ["#003C82", "#EA002A", "#ffffff"];

const OPTION_LETTERS = ["A", "B", "C"];

function PlaneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
    </svg>
  );
}

function FlightProgress({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center w-full px-[3.4vh]">
      {QUESTIONS.map((_, i) => (
        <div key={i} className="flex items-center flex-1 last:flex-none">
          <div className="relative flex items-center justify-center">
            {i === current && (
              <PlaneIcon className="absolute -top-[3.2vh] w-[3vh] h-[3vh] text-white drop-shadow" />
            )}
            <div
              className={`rounded-full border-2 transition-colors duration-500 w-[2.2vh] h-[2.2vh] ${
                i < current
                  ? "bg-white border-white"
                  : i === current
                    ? "bg-ac-red border-white scale-125"
                    : "bg-transparent border-white/50"
              }`}
            />
          </div>
          {i < QUESTIONS.length - 1 && (
            <div
              className={`flex-1 border-t-2 border-dashed mx-[0.8vh] ${
                i < current ? "border-white" : "border-white/40"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default function MissaoImprevistoZero() {
  const [stage, setStage] = useState<"home" | "quiz" | "result">("home");
  const [slide, setSlide] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const advanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const question = QUESTIONS[qIndex];
  const wonAll = correctCount === QUESTIONS.length;

  const backgroundPhoto =
    stage === "home"
      ? HOME_PHOTOS[slide]
      : stage === "quiz"
        ? question.photo
        : RESULT_PHOTO;

  useEffect(() => {
    [...HOME_PHOTOS, ...QUESTIONS.map((q) => q.photo), RESULT_PHOTO].forEach(
      (src) => {
        const img = new Image();
        img.src = src;
      },
    );
  }, []);

  useEffect(() => {
    if (stage !== "home") return;
    const timer = setInterval(
      () => setSlide((s) => (s + 1) % HOME_PHOTOS.length),
      HOME_SLIDE_MS,
    );
    return () => clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    if (stage === "home") return;
    const timer = setTimeout(
      resetGame,
      stage === "result" ? IDLE_RESULT_MS : IDLE_QUIZ_MS,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, qIndex]);

  useEffect(() => {
    if (stage !== "result" || !wonAll) return;
    const end = Date.now() + 2500;
    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors: BRAND_COLORS,
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors: BRAND_COLORS,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }, [stage, wonAll]);

  const getAudioCtx = () => {
    if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
    return audioCtxRef.current;
  };

  const playTone = (
    frequency: number,
    startDelay: number,
    duration: number,
    type: OscillatorType,
    volume: number,
  ) => {
    try {
      const ctx = getAudioCtx();
      const start = ctx.currentTime + startDelay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    } catch {
      // áudio indisponível: segue sem som
    }
  };

  const playCorrect = () => {
    playTone(659.25, 0, 0.15, "sine", 0.4);
    playTone(987.77, 0.13, 0.3, "sine", 0.4);
  };

  const playWrong = () => {
    playTone(196, 0, 0.25, "sawtooth", 0.25);
    playTone(130.81, 0.2, 0.35, "sawtooth", 0.25);
  };

  const startGame = () => {
    getAudioCtx().resume().catch(() => {});
    setQIndex(0);
    setPicked(null);
    setCorrectCount(0);
    setStage("quiz");
  };

  const handleAnswer = (index: number) => {
    if (picked !== null) return;
    setPicked(index);

    const isCorrect = index === question.correctIndex;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      playCorrect();
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: BRAND_COLORS,
      });
    } else {
      playWrong();
    }

    advanceRef.current = setTimeout(() => {
      if (qIndex < QUESTIONS.length - 1) {
        setQIndex((i) => i + 1);
        setPicked(null);
      } else {
        setStage("result");
      }
    }, FEEDBACK_MS);
  };

  function resetGame() {
    if (advanceRef.current) clearTimeout(advanceRef.current);
    setStage("home");
    setQIndex(0);
    setPicked(null);
    setCorrectCount(0);
  }

  const optionClasses = (index: number) => {
    if (picked === null) {
      return "bg-white border-ac-red text-abreu-ink active:scale-[0.98]";
    }
    if (index === question.correctIndex) {
      return "bg-ok border-ok text-white";
    }
    if (index === picked) {
      return "bg-ac-red border-ac-red text-white animate-shake";
    }
    return "bg-white border-ac-red/30 text-abreu-ink/40";
  };

  return (
    <div className="w-screen h-screen bg-[#021326] flex items-center justify-center">
      <div className="relative overflow-hidden bg-abreu-ink text-white h-full aspect-[9/16] max-w-full shadow-2xl">
      {/* Fundo: foto de destino + overlay azul */}
      <AnimatePresence mode="sync">
        <motion.img
          key={backgroundPhoto}
          src={backgroundPhoto}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-abreu-ink/80 via-abreu/60 to-abreu-ink/95" />

      {/* Logos das marcas */}
      <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-center gap-[1.7vh] pt-[4vh]">
        <img src={LOGO_ABREU} alt="Abreu" className="h-[5vh] w-auto" />
        <div className="h-[5vh] w-px bg-white/40" />
        <img src={LOGO_AC} alt="Assist Card" className="h-[4.5vh] w-auto" />
      </div>

      {/* Logo do evento */}
      <div className="absolute bottom-0 inset-x-0 z-20 flex justify-center pb-[1.6vh]">
        <img src={LOGO_ARENA} alt="Arena Abreu 2026" className="h-[8vh] w-auto" />
      </div>

      {/* --- TELA INICIAL --- */}
      <AnimatePresence>
        {stage === "home" && (
          <motion.div
            key="home"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center px-[4.5vh] text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="font-display font-semibold uppercase tracking-[0.35em] text-[2.2vh] text-white/80">
              Missão
            </p>
            <h1 className="font-display font-black italic uppercase leading-[0.9] text-[6.5vh]">
              Imprevisto
              <span className="block text-ac-red text-[8.5vh]">Zero</span>
            </h1>
            <p className="mt-[4vh] font-display font-semibold text-[3.4vh] leading-tight max-w-[80%]">
              Quando o inesperado acontece,
              <br />a Assist Card resolve.
            </p>
            <p className="mt-[2.5vh] text-[2.3vh] text-white/85 max-w-[75%] leading-snug">
              Vamos testar seus conhecimentos sobre os seguros de viagem
              internacionais Assist Card
            </p>

            <motion.button
              onClick={startGame}
              className="mt-[7vh] px-[5.6vh] py-[2.6vh] rounded-full bg-ac-red text-white font-display font-black uppercase tracking-wider text-[4vh] shadow-2xl"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ repeat: Infinity, duration: 1.6 }}
              whileTap={{ scale: 0.94 }}
            >
              Começar
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- TELA DE PERGUNTA --- */}
      <AnimatePresence mode="wait">
        {stage === "quiz" && (
          <motion.div
            key={`question-${qIndex}`}
            className="absolute inset-0 z-10 flex flex-col items-center justify-start px-[2.8vh] pt-[12.5vh] pb-[11vh]"
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -80 }}
            transition={{ duration: 0.35 }}
          >
            <FlightProgress current={qIndex} />

            {/* Cartão de embarque da pergunta */}
            <div className="mt-[2.5vh] w-full bg-white rounded-[2.5vh] shadow-2xl overflow-hidden border-4 border-ac-red">
              <div className="flex items-center justify-between px-[2.25vh] py-[1.4vh] bg-ac-red">
                <span className="font-display font-bold uppercase tracking-[0.25em] text-[2vh] text-white">
                  Pergunta {String(qIndex + 1).padStart(2, "0")}/
                  {String(QUESTIONS.length).padStart(2, "0")}
                </span>
                <span className="font-display font-bold uppercase tracking-[0.25em] text-[2vh] text-white/70">
                  Missão Imprevisto Zero
                </span>
              </div>

              <div className="px-[2.25vh] py-[1.9vh] border-b-2 border-dashed border-abreu-ink/20">
                <p className="text-abreu-ink font-display font-bold text-[2.8vh] leading-tight">
                  {question.text}
                </p>
              </div>

              <div className="flex flex-col gap-[1.3vh] px-[2.25vh] py-[1.9vh]">
                {question.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswer(index)}
                    className={`flex items-center gap-[1.7vh] text-left rounded-[2vh] border-2 px-[1.7vh] py-[1.4vh] transition-colors duration-300 ${optionClasses(index)}`}
                  >
                    <span
                      className={`shrink-0 flex items-center justify-center w-[4.6vh] h-[4.6vh] rounded-full font-display font-black text-[2.6vh] ${
                        picked !== null &&
                        (index === question.correctIndex || index === picked)
                          ? "bg-white/25 text-white"
                          : "bg-ac-red text-white"
                      }`}
                    >
                      {OPTION_LETTERS[index]}
                    </span>
                    <span className="font-semibold text-[2.4vh] leading-snug">
                      {option}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[5vh] mt-[1.2vh] flex items-center">
              <AnimatePresence>
                {picked !== null && (
                  <motion.p
                    key="feedback"
                    className={`font-display font-black italic uppercase text-[4vh] ${
                      picked === question.correctIndex
                        ? "text-white"
                        : "text-white/90"
                    }`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {picked === question.correctIndex
                      ? "Resposta certa!"
                      : "Não foi dessa vez!"}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- TELA DE RESULTADO --- */}
      <AnimatePresence>
        {stage === "result" && (
          <motion.div
            key="result"
            className="absolute inset-0 z-10 flex flex-col items-center justify-start px-[3.4vh] pt-[12.5vh] pb-[3vh]"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="w-full bg-white rounded-[2.5vh] shadow-2xl px-[2.8vh] py-[3.2vh] text-center flex flex-col items-center">
              <span className="font-display font-bold uppercase tracking-[0.25em] text-[2vh] text-abreu">
                Você acertou {correctCount} de {QUESTIONS.length}
              </span>

              <h1
                className={`mt-[1.2vh] font-display font-black italic uppercase leading-none text-[5.5vh] ${
                  wonAll ? "text-ac-red" : "text-abreu"
                }`}
              >
                {wonAll ? "Parabéns!" : "Você está no caminho!"}
              </h1>

              <p className="mt-[2vh] text-abreu-ink font-medium text-[2.4vh] leading-snug max-w-[90%]">
                {wonAll
                  ? "Você sabe lidar com imprevistos e seus clientes estão protegidos com Assist Card. Escaneie o QR code e retire um brinde na festa."
                  : "Escaneie o QR code, conheça melhor os benefícios da ASSIST CARD e retire um brinde na festa."}
              </p>

              <div className="mt-[2.5vh] p-[1vh] rounded-[2vh] border-4 border-ac-red">
                <img
                  src={QR_CODE}
                  alt="QR code — benefícios Assist Card"
                  className="w-[20vh] h-[20vh]"
                />
              </div>
              <p className="mt-[1.2vh] font-display font-bold uppercase tracking-[0.2em] text-[1.9vh] text-abreu-ink/60">
                Aponte a câmera do celular
              </p>
            </div>

            <motion.button
              onClick={resetGame}
              className="mt-[3vh] px-[4.5vh] py-[2vh] rounded-full bg-white/15 border-2 border-white text-white font-display font-black uppercase tracking-wider text-[2.8vh]"
              whileTap={{ scale: 0.94 }}
            >
              Jogar novamente
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

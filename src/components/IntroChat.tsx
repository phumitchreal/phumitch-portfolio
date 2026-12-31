import { ChatCircleIcon as ChatCircle, ProhibitIcon as Prohibit } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Chat, Message } from "../content/intro.ts";
import { song } from "../content/song.ts";
import { L, type Lang } from "../i18n.ts";
import { parseLyrics } from "../lib/lyrics.ts";
import { EASE } from "../lib/motion.ts";
import { playSong, songAudio } from "../lib/songAudio.ts";

/** Typing dots show this long before a message. */
const TYPING = 1.5;
/** The chat follows the song, but does not wait longer than this for a slow download. */
const PATIENCE = 2.5;
/** A skip lands just before the voice, not in the middle of the verse. */
const RUN_UP = 0.8;

type Line = Message & { sung?: boolean; track?: boolean };

/** The written messages, the opening of the verse as the reply, line by line as it is sung, then the end of it. */
function script(chat: Chat) {
  const verse = parseLyrics(song).filter((line) => line.time !== null).map((line) => ({ text: line.text, time: line.time ?? 0 }));
  const sung: Line[] = verse.slice(0, chat.verse).map(({ text, time }, i) => ({ from: "me", at: time - 0.15, th: text, en: text, sung: true, track: i === 0 }));
  return {
    lines: [...chat.messages, ...sung, ...chat.after] as Line[],
    voice: (verse[0]?.time ?? 0) - RUN_UP,
  };
}

type Props = {
  chat: Chat;
  /** `from` is where the page opens from. */
  onEnter: (from: DOMRect | null) => void;
  onLang: (lang?: Lang) => void;
};

/** The visitor's own time, set exactly where the homepage puts the name. */
function LockClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 5000);
    return () => window.clearInterval(timer);
  }, []);
  const two = (value?: number) => (value === undefined ? "" : String(value).padStart(2, "0"));
  const day = (locale: string) => now?.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" }) ?? "";
  return (
    <>
      <p className="lock__day"><L en={day("en-GB")} th={day("th-TH")} /></p>
      <p className="lock__clock" aria-hidden="true"><span>{two(now?.getHours())}</span><span>{two(now?.getMinutes())}</span></p>
    </>
  );
}

function Bubble({ line, typing }: { line: Line; typing: boolean }) {
  const mine = line.from === "me";
  return (
    <motion.div
      layout className="say" data-from={line.from} data-track={line.track ? "" : undefined}
      style={{ borderRadius: 28, [mine ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 8 }}
      transition={{ layout: { duration: 0.5, ease: EASE } }}
    >
      {typing ? (
        <motion.span key="dots" layout="position" className="say__dots" aria-hidden="true"><i /><i /><i /></motion.span>
      ) : (
        <motion.span key="text" layout="position" className="say__text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.1 }}>
          {line.track && song.cover && <img src={song.cover} alt="" />}
          <span>
            {line.track && <small>{song.title}</small>}
            <L en={line.en} th={line.th} />
          </span>
        </motion.span>
      )}
    </motion.div>
  );
}

export default function IntroChat({ chat, onEnter, onLang }: Props) {
  const reduced = useReducedMotion() === true;
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const left = useRef(false);
  const { lines, voice } = useMemo(() => script(chat), [chat]);
  const music = chat.verse > 0;
  const blocked = lines.some((line) => line.from === "block" && time >= line.at);

  const leave = () => {
    if (left.current) return;
    left.current = true;
    const bubbles = list.current?.querySelectorAll(".say");
    onEnter(bubbles?.[bubbles.length - 1]?.getBoundingClientRect() ?? null);
  };

  useEffect(() => {
    if (!open) return;
    const started = performance.now();
    const el = music ? songAudio() : null;
    const timer = window.setInterval(() => {
      const waited = (performance.now() - started) / 1000;
      const at = el ? Math.max(el.currentTime, waited - PATIENCE) : waited;
      setTime(at);
      if (at >= chat.ends) {
        window.clearInterval(timer);
        leave();
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, [open]);

  const read = () => {
    if (open) return;
    onLang();
    if (music) playSong(0);
    setOpen(true);
  };
  const skip = (lang?: Lang) => {
    onLang(lang);
    if (music) playSong(voice);
    leave();
  };

  return (
    <div className="lock" data-open={open ? "" : undefined} onClick={read}>
      <LockClock />
      <div className="lock__actor" aria-hidden="true"><img src="/character.svg" alt="" /></div>

      <AnimatePresence>
        {!open && (
          <motion.button
            key="note" type="button" className="lock__note" exit={{ opacity: 0, y: reduced ? 0 : -30, scale: reduced ? 1 : 0.92 }} transition={{ duration: 0.3, ease: EASE }}
          >
            <span className="lock__face" aria-hidden="true">{chat.photo ? <img src={chat.photo} alt="" /> : <ChatCircle size={26} />}</span>
            <span className="lock__text">
              <strong><L en={chat.name.en} th={chat.name.th} /></strong>
              <span><L en={lines[0].en} th={lines[0].th} /></span>
            </span>
            <span className="lock__read"><L en="Read" th="อ่าน" /></span>
          </motion.button>
        )}
      </AnimatePresence>

      {open && (
        <div ref={list} className="lock__chat" role="log" data-blocked={blocked ? "" : undefined}>
          {lines.map((line, i) => {
            const sent = time >= line.at;
            const typing = !sent && !line.sung && line.from !== "block" && time >= line.at - TYPING;
            if (!sent && !typing) return null;
            // Older messages slide up as a new one comes in below them.
            return (
              <motion.div
                key={i} layout="position" className="lock__slot" data-from={line.from}
                initial={reduced ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, layout: { duration: 0.7, ease: EASE } }}
              >
                {lines[i - 1]?.from !== line.from && line.from === "them" && <p className="lock__name"><L en={chat.name.en} th={chat.name.th} /></p>}
                {line.from === "block"
                  ? <p className="say lock__block"><Prohibit size={22} /><L en={line.en} th={line.th} /></p>
                  : <Bubble line={line} typing={typing} />}
              </motion.div>
            );
          })}
        </div>
      )}

      <div className="lock__foot" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => skip()}><L en="Skip" th="ข้าม" /></button>
        {!open && <button type="button" onClick={() => skip(document.documentElement.lang === "en" ? "th" : "en")}><L en="ภาษาไทย" th="English" /></button>}
      </div>
    </div>
  );
}

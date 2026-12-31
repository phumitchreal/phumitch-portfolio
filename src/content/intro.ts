/**
 * แชทในหน้า intro แก้ข้อความได้เลย
 * from: "them" = ฝั่งซ้าย, "me" = ฝั่งขวา, "block" = ป้ายกลางจอว่าบล็อกแล้ว
 * at = วินาทีที่ข้อความเด้ง ห่างกันประมาณ 2.7 วินาที (1 ห้องเพลง) กำลังอ่านทันและลงจังหวะ
 */
type Text = { th: string; en: string };
export type Message = Text & { from: "them" | "me" | "block"; at: number };
export type Chat = {
  name: Text;
  photo?: string;
  messages: Message[];
  /** ตอบเป็นเนื้อเพลงกี่บรรทัดแรก (เวลามาจาก content/song.ts) 0 = ไม่มีเพลง */
  verse: number;
  /** ข้อความหลังท่อนเพลง */
  after: Message[];
  /** วินาทีที่เว็บเปิด */
  ends: number;
};

/** เรื่องสมมติ: เพื่อนเก่าทักมาดูถูก เพลงเป็นคนตอบ แล้วมันกำลังจะด่ากลับแต่โดนบล็อกก่อน */
export const oldFriend: Chat = {
  name: { th: "เพื่อนเก่า", en: "Old friend" },
  messages: [
    { from: "them", at: 0.2, th: "ไอ้กีต้า ยังทำเว็บกากๆ อยู่ปะวะ 555", en: "yo Guitar, still making trash websites? lol" },
    { from: "them", at: 2.9, th: "ให้ AI ทำให้หมดอะดิ กระจอกสัส", en: "AI does it all for you, right? pathetic" },
    { from: "me", at: 5.65, th: "แล้วมึงทักมาทำเหี้ยไร", en: "then why the fuck are you texting me" },
    { from: "them", at: 8.4, th: "กลับมาเป็นเพื่อนกูดิ กูสงสาร", en: "come be my friend again, I feel sorry for you" },
  ],
  verse: 4,
  after: [
    { from: "them", at: 24.6, th: "ไอ้เหี้ย มึงคิดว่ามึงเป็นใค", en: "you piece of shit, who do you think you a" },
    { from: "block", at: 25.9, th: "บล็อกเพื่อนเก่าแล้ว", en: "Old friend is blocked" },
  ],
  ends: 27.7,
};

/** หน้า /countdown: ห้ามเฉลยว่าหน้านั้นจะถามอะไร และไม่เปิดเพลง */
export const lookAtThis: Chat = {
  name: { th: "กีต้า", en: "Guitar" },
  photo: "/character-head.webp",
  messages: [
    { from: "them", at: 0.3, th: "อยู่ไหม", en: "you there?" },
    { from: "them", at: 2.9, th: "คืนนี้ไฟที่องค์พระสวยมากเลย", en: "the lights on the great chedi are beautiful tonight" },
    { from: "them", at: 5.9, th: "อยากให้มาดูด้วยกัน", en: "I want you to see them with me" },
    { from: "me", at: 8.8, th: "ไปดิ", en: "let's go" },
  ],
  verse: 0,
  after: [],
  ends: 10.8,
};

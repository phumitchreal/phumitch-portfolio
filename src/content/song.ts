/**
 * song.ts — home-page "now playing" card content.
 *
 * PASTE THE LYRICS into `lyrics` below and they render in the card
 * automatically (this file is the only place to edit).
 * Leave `lyrics` empty and the lyrics block is hidden.
 */
export type Song = {
  title: string;
  artist: string;
  /** Cover image path from /public, e.g. "/song-cover.avif" (optional). */
  cover?: string;
  year?: string;
  duration?: string;
  /** Direct audio file path from /public (e.g. "/song.mp3") or stream URL for built-in playback. */
  audioUrl?: string;
  /** Optional explicit embed URL (YouTube / Spotify iframe). Auto-detected from `url` when omitted. */
  embedUrl?: string;
  /** Link to listen, e.g. a YouTube / YouTube Music / Spotify track URL. */
  url?: string;
  /** Lyrics — plain text; line breaks are preserved. */
  lyrics?: string;
  /** Where the artist publishes the lyrics; linked from the card while `lyrics` is empty. */
  lyricsUrl?: string;
  /** Who made the song, in the order the artist lists them. */
  credits?: { en: string; th: string; names: string }[];
};

export const song: Song = {
  title: "DISSLAME!",
  artist: "KRK ft. N/A, YOUNG J",
  cover: "https://i.ytimg.com/vi/DRMXKjbkphc/mqdefault.jpg", // ← ภาพปกจากคลิป YouTube ตัวเดียวกับ url
  year: "2026",
  duration: "4:43",
  audioUrl: "", // ← หรือวางไฟล์เสียงที่มีสิทธิ์ใช้ใน public/ แล้วใส่ "/song.mp3"
  embedUrl: "", // ← ไม่ต้องใส่ก็ได้ ถ้าช่อง url เป็นลิงก์เพลงตรงจาก YouTube หรือ Spotify ระบบจะแปลงเป็น embed ให้อัตโนมัติ
  url: "https://www.youtube.com/watch?v=DRMXKjbkphc", // ← ลิงก์เพลงตรง ใช้เปิด player ในการ์ด
  credits: [
    { en: "Lyrics", th: "เนื้อร้อง", names: "KRK, N/A, YOUNG J" },
    { en: "Produced by", th: "โปรดิวเซอร์", names: "ESAN AMBIAN x JKR" },
    { en: "Vocal mix", th: "มิกซ์เสียงร้อง", names: "JKR" },
    { en: "Guitar", th: "กีตาร์", names: "THiRDZ" },
    { en: "Music video", th: "มิวสิกวิดีโอ", names: "highlabs house" },
  ],
  lyricsUrl: "https://www.youtube.com/watch?v=DRMXKjbkphc", // ← KRK ลงเนื้อเพลงไว้ในคำอธิบายใต้คลิป
  lyrics: "", // ← วางเนื้อเพลงตรงนี้ (แสดงในกล่องเนื้อเพลงบน navbar อัตโนมัติ)
};
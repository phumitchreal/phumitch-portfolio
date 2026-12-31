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
};

export const song: Song = {
  title: "เขียว เหลือง แดง (Get high)",
  artist: "PUN, THE TOYS",
  cover: "", // ← วางปกเพลงใหม่ใน public/ แล้วใส่ path เช่น "/song-cover.avif"
  year: "2026",
  duration: "3:25",
  audioUrl: "", // ← หรือวางไฟล์เสียงที่มีสิทธิ์ใช้ใน public/ แล้วใส่ "/song.mp3"
  embedUrl: "", // ← ไม่ต้องใส่ก็ได้ ถ้าช่อง url เป็นลิงก์เพลงตรงจาก YouTube หรือ Spotify ระบบจะแปลงเป็น embed ให้อัตโนมัติ
  url: "https://www.youtube.com/watch?v=4wUoeTTKZos", // ← ลิงก์เพลงตรง ใช้เปิด player ในการ์ด
  lyrics: "", // ← วางเนื้อเพลงตรงนี้ (แสดงในกล่องเนื้อเพลงบน navbar อัตโนมัติ)
};
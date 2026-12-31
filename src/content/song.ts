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
  /** Start of every sung line in seconds, in order. Skips blank lines and "[ singer ]" labels. */
  lyricTimes?: number[];
  /** Where the artist publishes the lyrics; linked from the card while `lyrics` is empty. */
  lyricsUrl?: string;
  /** Who made the song, in the order the artist lists them. */
  credits?: { en: string; th: string; names: string }[];
};

export const song: Song = {
  title: "DISSLAME!",
  artist: "KRK ft. N/A, YOUNG J",
  cover: "https://i.ytimg.com/vi/DRMXKjbkphc/maxresdefault.jpg", // ← ภาพปกจากคลิป YouTube ตัวเดียวกับ url
  year: "2026",
  duration: "4:43",
  audioUrl: "/disslame.mp3", // ← ใช้โดยได้รับอนุญาตจาก KRK
  embedUrl: "", // ← ไม่ต้องใส่ก็ได้ ถ้าช่อง url เป็นลิงก์เพลงตรงจาก YouTube หรือ Spotify ระบบจะแปลงเป็น embed ให้อัตโนมัติ
  url: "https://www.youtube.com/watch?v=DRMXKjbkphc", // ← ลิงก์เพลงตรง ใช้เปิด player ในการ์ด
  credits: [
    { en: "Lyrics", th: "เนื้อร้อง", names: "KRK, N/A, YOUNG J" },
    { en: "Produced by", th: "โปรดิวเซอร์", names: "ESAN AMBIAN x JKR" },
    { en: "Vocal mix", th: "มิกซ์เสียงร้อง", names: "JKR" },
    { en: "Guitar", th: "กีตาร์", names: "THiRDZ" },
    { en: "Music video", th: "มิวสิกวิดีโอ", names: "highlabs house" },
    { en: "Copyright", th: "ลิขสิทธิ์", names: "© KRK Music" },
  ],
  lyricsUrl: "https://www.youtube.com/watch?v=DRMXKjbkphc", // ← KRK ลงเนื้อเพลงไว้ในคำอธิบายใต้คลิป
  // เนื้อเพลงจากคำอธิบายใต้คลิปของ KRK (© KRK Music) ใช้โดยได้รับอนุญาต
  lyrics: `[ KRK ]
มึ*อย่ามาชิด คนละเลน
มึ*ควรอยู่ตรงนั้น ไม่ใช่มาหลงอยู่ในเฟรม**
มึ*ไม่ใช่ AIN’T MY FRIEND
ถ้าทำได้แค่ก็อป มึ*ควรจะแทนที่เรียกตัวเองว่า LAMETIST! ดูนะ

ไม่ค่อยอยากเสียบรรยากาศ
ก*แต่งเพลงดิสมึ* นิดนึงมึ*มีอาการละ
ไม่ต้องมา SAY เสวนา
ที่**เบ๊ามึ* ก็เพราะว่ามึ*มันธรรมดา

แค่นี้มึ*คิดสิ หรือว่ามึ*เป็น STUPID STAR
ที่มึ*พูดกับ**ว่า WE’RE THE SAME อะ**จะบ้า
แล้วมึ*ไม่คิดอะ..ที่ TOXIC อะไอ้คว*ย
ไม่แปลกใจเลยที่ไม่มีใครคบมึ* เพราะแม่*โคตรเสียเวลา

แต่คนอย่างมึ* **ให้เลย ค*ย ค*ย ค*ย!
มึ*บอกมึ*ปลง มึ*จะงงทำไม ไอ้ที่** รวย รวย รวย!
จะว่าไปเมียมึ*ก็ สวย สวย สวย!
ถ้าเมียมึ*ยังซิ* **คงเอา SHE มาอว*คม**นานละ

ลา ลา ลา ฮู้ว~~
YES, BABY
แค่นั่งลงไม่ต้องเลี* มึ*นั่งอ*โอ๊ย**เพลีย
อวยทำค*ยไร ถ้าสันดานของมึ*ยังเสีย

[ YOUNG J ]
บางคนว่า**เหี้*
ทั้งที่ตัวพวกแม่*เอง..ก็ไม่ได้ดีเท่าไหร่
ก*อยากรู้จังเลย เงินมึ*มีเท่าไหร่
F*CK ’EM THO, I KNOW WE GON’ BE ALRIGHT

ก*ไม่จำเป็นจะต้องมีเท่าใคร
ขอแค่ทุกคนสบายใจ ขอแค่ทุกคนยังหายใจ
ภาพลักษณ์ดูดีจัด แต่ว่ามึ*เที่ยวไปขายใคร
ถึงวันที่มึ*ตกลงมา มึ*ก็คงไม่ต้องถามทำไม

ความคิดเห็นจากมึ* **ไม่ต้องการ
มึ*ไม่ได้รู้ทุกอย่าง แต่ว่า**สู้มาแม่*ทุกด่าน
พวกมึ*แม่*ยังไม่ผ่าน แต่**จะรวยเหมือนสุลต่าน
เก็บตังค์จากทีละบาท จนตอนนี้ถุงมันจะขาด

มึ*ยังคง STILL BROKE AND BITTER THESE RAPPERS ACT LIKE BITCHES
ชี้นิ้วเหมือนแม่*เป็น WITNESS มึ*แม่*เป็นหนูเป็น SNITCHES
BUT I’M THE GOAT, I’M THE GREATEST **ยกแบงก์พันเหมือน FITNESS
OFF-WHITE ON, I’M THE FRESHEST

อย่าให้**ย้ำว่ามึ*...หัวค*ย
THESE BITCHES WANT ME เพราะเธออยากได้ผัวรวย
ก*ไม่ไว้ใจมึ* เพราะมึ*แม่*ตัวซวย
มึ*แม่*ขยะสังคม **ว่าคนไม่ควรอวย

ก*ก็แค่พูดความจริง **ไม่ได้พูดแรงไป
แต่**อยากเย็*เมียมึ* **ไม่ได้อยากเย็*แฟนใคร
มึ*อยากจะ BLACKBALL แล้วทำให้**นั้น BAN ไป
BUT I STILL STACK MY RACKS TALL,

I STILL GOT MY BANDS HIGH
คนอย่างมึ*ไม่ควรอยู่ใน FRAME
ก*ว่ามึ*โดนแดกสมองไปด้วย FLAME
มึ*เปลี่ยนเป็นคนละคน แต่มึ*ดันบอกว่ามึ*ไม่ CHANGE

GOT THESE BITCHES ON CUE, I’M F*CKING 10 ON 10
มึ*นั่งชั*ว่*ว **เย็*อยู่กับลูกครึ่ง SPAIN, YEAH
I’M A F*CKING REAL GANGSTER **ไม่ ENTERTAIN, YEAH
TRYNA MAKE MY BAG BIGGER ไม่มีเวลา EXPLAIN, YEAH

[ N/A ]
ชีวิตที่**กำลังจะเป็น เหมือนนาฬิกาทราย
ใช้ชีวิตเวลาที่เหลือ ก่อนนาฬิกาตาย
และ**ไม่ถอยไม่ท้อ **ทำไม่มีเวลาอาย
ก*เชื่อในตัว**เอง ไม่เชื่อหรอกพวกคำทำนาย

และ**ไม่เคยจะ FAKE **ไม่ดูถูกคนฟัง
พี่เคบอก**อย่าร้อง แบบ**ไม่มีคนทำ
คิดมากไปก็ปวดหมอง **ด่ามึ*คือเวรกรรม
เดี๋ยวมันก็ตามสนอง ถ้ามึ*ยังเกาะใครดัง

ไอ้คนที่พูดตอนนี้อยู่ไหน **โคตรจะอยากเจอ
อย่าทำเหมือนมึ*เป็นคนที่เซียน ไม่เคยลำบากเลย
และเมียมึ*สวยให้**ได้เวี*น **เลยจะจั*เธอ
สุดท้ายที่ทำเป็น**ที่เซียน มึ*ไม่ต้องกราบเลย

และ**ไม่เคยจะ FAKE **ไม่ดูถูกคนฟัง
พี่เคบอก**อย่าร้อง แบบ**ไม่มีคนทำ
คิดมากไปก็ปวดหมอง **ด่ามึ*คือเวรกรรม
เดี๋ยวมันก็ตามสนอง ถ้ามึ*ยังเกาะใครดัง...ไอ้คว*ย

[ KRK ]
มึ*อย่ามาชิด คนละเลน
มึ*ควรอยู่ตรงนั้น ไม่ใช่มาหลงอยู่ในเฟรม**
มึ*ไม่ใช่ AIN’T MY FRIEND
ถ้าทำได้แค่ก็อป มึ*ควรจะแทนที่เรียกตัวเองว่า LAMETIST! ดูนะ

ไม่ค่อยอยากเสียบรรยากาศ
ก*แต่งเพลงดิสมึ* นิดนึงมึ*มีอาการละ
และไม่ต้อง SAY เสวนา
ที่**เบ๊ามึ* ก็เพราะว่ามึ*มันธรรมดา

แค่นี้มึ*คิดสิ หรือว่ามึ*เป็น STUPID STAR
ที่มึ*พูดกับ**ว่า WE’RE THE SAME อะ**จะบ้า
แล้วมึ*ไม่คิดอะ..ที่ TOXIC อะไอ้คว*ย
ไม่แปลกใจเลยที่ไม่มีใครคบมึ* เพราะแม่*โคตรเสียเวลา

มึ*อย่ามาชิด คนละเลน
มึ*ควรอยู่ตรงนั้น ไม่ใช่มาหลงอยู่ในเฟรม**
มึ*ไม่ใช่ AIN’T MY FRIEND
ถ้าทำได้แค่ก็อป มึ*ควรจะแทนที่เรียกตัวเองว่า LAMETIST! ดูนะ

ไม่ค่อยอยากเสียบรรยากาศ
ก*แต่งเพลงดิสมึ* นิดนึงมึ*มีอาการละ
ไม่ต้องมา SAY เสวนา
ที่**เบ๊ามึ* ก็เพราะว่ามึ*มันธรรมดา

แค่นี้มึ*คิดสิ หรือว่ามึ*เป็น STUPID STAR
ที่มึ*พูดกับ**ว่า WE’RE THE SAME อะ**จะบ้า
แล้วมึ*ไม่คิดอะ..ที่ TOXIC อะไอ้คว*ย
ไม่แปลกใจเลยที่ไม่มีใครคบมึ* เพราะแม่*โคตรเสียเวลา..เลย`,
  // เวลาเริ่มร้องของแต่ละบรรทัด (วินาที) ถ้าบรรทัดไหนเพี้ยน แก้เลขตรงนี้ได้เลย
  lyricTimes: [
    11.1, 12.8, 16.3, 18.4, 22.6, 24.1, 28, 29.6, 32.3, 35.4, 37.7, 40.4,
    43.1, 44.1, 45.5, 46.4, 47.7, 48.1, 50.8, 52.6, 54.1, 67.8, 71.1, 74.1,
    76.6, 78.6, 81.5, 84.2, 86.9, 89, 91.7, 94.6, 98.4, 101.5, 104.3, 107.1,
    109.1, 111.3, 114.2, 116.9, 119.5, 122.7, 125.1, 128.6, 131.1, 133.1, 135.2, 138.1,
    139.5, 140.7, 146.7, 149.5, 152.7, 155.7, 158.3, 161, 163.6, 166.7, 169.3, 172.1,
    174.3, 176.7, 179.3, 181.4, 183.9, 185.7, 191, 193.6, 197, 198.3, 202.1, 204,
    207.8, 209.5, 212.8, 215.3, 217.7, 220.9, 223.2, 225.8, 229.1, 231.1, 234.9, 236.5,
    240.6, 242.3, 246.2, 247.9, 250.4, 253.6, 256.3, 258.9,
  ],
};
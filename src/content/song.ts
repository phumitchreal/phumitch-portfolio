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
มึงอย่ามาชิด คนละเลน
มึงควรอยู่ตรงนั้น ไม่ใช่มาหลงอยู่ในเฟรมกู
มึงไม่ใช่ AIN’T MY FRIEND
ถ้าทำได้แค่ก็อป มึงควรจะแทนที่เรียกตัวเองว่า LAMETIST! ดูนะ

ไม่ค่อยอยากเสียบรรยากาศ
กูแต่งเพลงดิสมึง นิดนึงมึงมีอาการละ
ไม่ต้องมา SAY เสวนา
ที่กูเบ๊ามึง ก็เพราะว่ามึงมันธรรมดา

แค่นี้มึงคิดสิ หรือว่ามึงเป็น STUPID STAR
ที่มึงพูดกับกูว่า WE’RE THE SAME อะกูจะบ้า
แล้วมึงไม่คิดอะ..ที่ TOXIC อะไอ้ควย
ไม่แปลกใจเลยที่ไม่มีใครคบมึง เพราะแม่งโคตรเสียเวลา

แต่คนอย่างมึง กูให้เลย ควย ควย ควย!
มึงบอกมึงปลง มึงจะงงทำไม ไอ้ที่กู รวย รวย รวย!
จะว่าไปเมียมึงก็ สวย สวย สวย!
ถ้าเมียมึงยังซิง กูคงเอา SHE มาอมควยกูนานละ

ลา ลา ลา ฮู้ว~~
YES, BABY
แค่นั่งลงไม่ต้องเลีย มึงนั่งอมโอ๊ยกูเพลีย
อวยทำควยไร ถ้าสันดานของมึงยังเสีย

[ YOUNG J ]
บางคนว่ากูเหี้ย
ทั้งที่ตัวพวกแม่งเอง..ก็ไม่ได้ดีเท่าไหร่
กูอยากรู้จังเลย เงินมึงมีเท่าไหร่
FUCK ’EM THO, I KNOW WE GON’ BE ALRIGHT

กูไม่จำเป็นจะต้องมีเท่าใคร
ขอแค่ทุกคนสบายใจ ขอแค่ทุกคนยังหายใจ
ภาพลักษณ์ดูดีจัด แต่ว่ามึงเที่ยวไปขายใคร
ถึงวันที่มึงตกลงมา มึงก็คงไม่ต้องถามทำไม

ความคิดเห็นจากมึง กูไม่ต้องการ
มึงไม่ได้รู้ทุกอย่าง แต่ว่ากูสู้มาแม่งทุกด่าน
พวกมึงแม่งยังไม่ผ่าน แต่กูจะรวยเหมือนสุลต่าน
เก็บตังค์จากทีละบาท จนตอนนี้ถุงมันจะขาด

มึงยังคง STILL BROKE AND BITTER THESE RAPPERS ACT LIKE BITCHES
ชี้นิ้วเหมือนแม่งเป็น WITNESS มึงแม่งเป็นหนูเป็น SNITCHES
BUT I’M THE GOAT, I’M THE GREATEST กูยกแบงก์พันเหมือน FITNESS
OFF-WHITE ON, I’M THE FRESHEST

อย่าให้กูย้ำว่ามึง...หัวควย
THESE BITCHES WANT ME เพราะเธออยากได้ผัวรวย
กูไม่ไว้ใจมึง เพราะมึงแม่งตัวซวย
มึงแม่งขยะสังคม กูว่าคนไม่ควรอวย

กูก็แค่พูดความจริง กูไม่ได้พูดแรงไป
แต่กูอยากเย็ดเมียมึง กูไม่ได้อยากเย็ดแฟนใคร
มึงอยากจะ BLACKBALL แล้วทำให้กูนั้น BAN ไป
BUT I STILL STACK MY RACKS TALL,

I STILL GOT MY BANDS HIGH
คนอย่างมึงไม่ควรอยู่ใน FRAME
กูว่ามึงโดนแดกสมองไปด้วย FLAME
มึงเปลี่ยนเป็นคนละคน แต่มึงดันบอกว่ามึงไม่ CHANGE

GOT THESE BITCHES ON CUE, I’M FUCKING 10 ON 10
มึงนั่งชักว่าว กูเย็ดอยู่กับลูกครึ่ง SPAIN, YEAH
I’M A FUCKING REAL GANGSTER กูไม่ ENTERTAIN, YEAH
TRYNA MAKE MY BAG BIGGER ไม่มีเวลา EXPLAIN, YEAH

[ N/A ]
ชีวิตที่กูกำลังจะเป็น เหมือนนาฬิกาทราย
ใช้ชีวิตเวลาที่เหลือ ก่อนนาฬิกาตาย
และกูไม่ถอยไม่ท้อ กูทำไม่มีเวลาอาย
กูเชื่อในตัวกูเอง ไม่เชื่อหรอกพวกคำทำนาย

และกูไม่เคยจะ FAKE กูไม่ดูถูกคนฟัง
พี่เคบอกกูอย่าร้อง แบบกูไม่มีคนทำ
คิดมากไปก็ปวดหมอง กูด่ามึงคือเวรกรรม
เดี๋ยวมันก็ตามสนอง ถ้ามึงยังเกาะใครดัง

ไอ้คนที่พูดตอนนี้อยู่ไหน กูโคตรจะอยากเจอ
อย่าทำเหมือนมึงเป็นคนที่เซียน ไม่เคยลำบากเลย
และเมียมึงสวยให้กูได้เวียน กูเลยจะจัดเธอ
สุดท้ายที่ทำเป็นกูที่เซียน มึงไม่ต้องกราบเลย

และกูไม่เคยจะ FAKE กูไม่ดูถูกคนฟัง
พี่เคบอกกูอย่าร้อง แบบกูไม่มีคนทำ
คิดมากไปก็ปวดหมอง กูด่ามึงคือเวรกรรม
เดี๋ยวมันก็ตามสนอง ถ้ามึงยังเกาะใครดัง...ไอ้ควย

[ KRK ]
มึงอย่ามาชิด คนละเลน
มึงควรอยู่ตรงนั้น ไม่ใช่มาหลงอยู่ในเฟรมกู
มึงไม่ใช่ AIN’T MY FRIEND
ถ้าทำได้แค่ก็อป มึงควรจะแทนที่เรียกตัวเองว่า LAMETIST! ดูนะ

ไม่ค่อยอยากเสียบรรยากาศ
กูแต่งเพลงดิสมึง นิดนึงมึงมีอาการละ
และไม่ต้อง SAY เสวนา
ที่กูเบ๊ามึง ก็เพราะว่ามึงมันธรรมดา

แค่นี้มึงคิดสิ หรือว่ามึงเป็น STUPID STAR
ที่มึงพูดกับกูว่า WE’RE THE SAME อะกูจะบ้า
แล้วมึงไม่คิดอะ..ที่ TOXIC อะไอ้ควย
ไม่แปลกใจเลยที่ไม่มีใครคบมึง เพราะแม่งโคตรเสียเวลา

มึงอย่ามาชิด คนละเลน
มึงควรอยู่ตรงนั้น ไม่ใช่มาหลงอยู่ในเฟรมกู
มึงไม่ใช่ AIN’T MY FRIEND
ถ้าทำได้แค่ก็อป มึงควรจะแทนที่เรียกตัวเองว่า LAMETIST! ดูนะ

ไม่ค่อยอยากเสียบรรยากาศ
กูแต่งเพลงดิสมึง นิดนึงมึงมีอาการละ
ไม่ต้องมา SAY เสวนา
ที่กูเบ๊ามึง ก็เพราะว่ามึงมันธรรมดา

แค่นี้มึงคิดสิ หรือว่ามึงเป็น STUPID STAR
ที่มึงพูดกับกูว่า WE’RE THE SAME อะกูจะบ้า
แล้วมึงไม่คิดอะ..ที่ TOXIC อะไอ้ควย
ไม่แปลกใจเลยที่ไม่มีใครคบมึง เพราะแม่งโคตรเสียเวลา..เลย`,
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
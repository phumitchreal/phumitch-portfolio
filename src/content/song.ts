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
    11.1, 13, 16.7, 18.5, 22.7, 24.1, 28.2, 30, 32.3, 35.5, 37.7, 40.5,
    43.2, 45.2, 48.6, 50.7, 56.3, 58.7, 59.5, 62.8, 66.5, 67.9, 71.3, 74,
    76.8, 78.7, 81.7, 84.4, 87.3, 89.2, 91.9, 94.7, 98.5, 101.8, 104.5, 107.3,
    109.2, 111.7, 114.4, 117.1, 119.9, 122.6, 125.3, 127.9, 129.4, 133, 135.5, 138.2,
    140.9, 143.7, 146.8, 149.5, 152.9, 155.8, 158.5, 161.1, 163.9, 166.6, 169.3, 172,
    174.8, 177.5, 180.3, 183, 185.7, 188.4, 191.2, 193.8, 196.6, 197.8, 202.2, 203.9,
    208.2, 209.6, 213.6, 215.5, 217.7, 221, 223.2, 225.9, 229.3, 231.2, 234.9, 236.6,
    240.9, 242.3, 246.3, 248.2, 250.5, 253.7, 255.9, 258.6,
  ],
};
/**
 * Admin sign-in helpers. Supabase Auth checks the password and the database rules decide who may
 * write (see supabase/2-admin-access.sql): nothing in the browser grants access by itself.
 */

type ServiceError = { message?: string; code?: string; status?: number };

const read = (err: unknown): ServiceError => (typeof err === "object" && err !== null ? (err as ServiceError) : {});

export function authMessage(err: unknown): string {
  const { code, status, message } = read(err);
  if (code === "invalid_credentials") return "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
  if (code === "email_not_confirmed") return "ยังไม่ได้ยืนยันอีเมลของบัญชีนี้ใน Supabase";
  if (code === "weak_password") return "รหัสผ่านใหม่เดาง่ายเกินไป ลองให้ยาวขึ้น";
  if (code === "same_password") return "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสเดิม";
  if (status === 429) return "ลองหลายครั้งเกินไป รอสักครู่แล้วลองใหม่";
  if (!status) return "เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่";
  return message || "เกิดข้อผิดพลาดในการเข้าสู่ระบบ";
}

/**
 * Throws unless the write really changed something. When the rules hide a row, the database
 * answers "success" with no rows, so an error check alone would report a save that never happened.
 * The write must end in `.select("id")`.
 */
export function assertSaved(result: { error: unknown; data: unknown[] | null }): void {
  const { code, message } = read(result.error);
  if (code === "PGRST301" || code === "PGRST303") throw new Error("หมดเวลาเข้าสู่ระบบ ออกแล้วเข้าใหม่อีกครั้ง");
  if (code === "42501") throw new Error("บัญชีนี้ไม่มีสิทธิ์แก้ข้อมูล");
  if (result.error) throw new Error(message || "บันทึกไม่สำเร็จ");
  if (!result.data?.length) throw new Error("ไม่มีอะไรถูกบันทึก บัญชีนี้อาจไม่มีสิทธิ์แก้ข้อมูล");
}

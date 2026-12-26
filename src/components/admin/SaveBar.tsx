import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FloppyDiskIcon as FloppyDisk } from "@phosphor-icons/react";

/** Slides in only while there is something to save, so it never covers an untouched form. */
export default function SaveBar({ dirty, saving, label }: { dirty: boolean; saving: boolean; label: string }) {
  const reduced = useReducedMotion();
  return (
    <div className="adm-save">
      <AnimatePresence>
        {dirty && (
          <motion.div
            className="adm-save__bar"
            initial={{ opacity: 0, y: reduced ? 0 : 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : 40 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <span>ยังไม่ได้บันทึก</span>
            <button type="submit" disabled={saving} className="btn-primary cursor-pointer">
              <FloppyDisk size={16} />
              {saving ? "กำลังบันทึก..." : label}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

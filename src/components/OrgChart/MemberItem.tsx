import { motion } from "motion/react";
import type { MemberItemProps } from "./interfaces";
import { Close, Draggable, UserAvatar } from "@carbon/icons-react";
import { Button } from "@carbon/react";

function MemberItem({
  name,
  isDragging,
  onDragStart,
  onDragEnd,
  onUnassign,
}: MemberItemProps) {
  return (
    <motion.div
      draggable
      onDragStart={(e) => onDragStart(e as any, name)}
      onDragEnd={onDragEnd}
      layout
      className={`member-item ${isDragging ? "member-item--dragging" : ""}`}
      whileHover={{
        borderColor: "var(--cds-border-strong-01, #8d8d8d)",
      }}
    >
      <Draggable size={14} className="member-item__icon" />

      <UserAvatar size={14} className="member-item__icon" />

      <span className="member-item__name">{name}</span>

      <Button
        kind="ghost"
        size="sm"
        hasIconOnly
        renderIcon={Close}
        iconDescription="Remove"
        className="member-item__remove-btn"
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          onUnassign(name);
        }}
      />
    </motion.div>
  );
}
export default MemberItem;

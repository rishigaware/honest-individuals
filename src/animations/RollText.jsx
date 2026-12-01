/**
 * Button label that rolls up on hover: the text slides out the top while an identical copy
 * slides in from below. The copy is hidden from screen readers. Styles live in motion.css and
 * apply inside .btn-primary, .btn-secondary and any element marked [data-roll].
 */
export default function RollText({ children }) {
  return (
    <span className="roll-text">
      <span className="roll-text__line">{children}</span>
      <span className="roll-text__line roll-text__line--clone" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

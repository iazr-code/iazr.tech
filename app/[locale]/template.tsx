/**
 * A template re-mounts on every navigation (a layout does not), so each page
 * enters with a short rise and fade (CSS `.page-enter`, none under reduced
 * motion). The animation ends with no transform, so fixed descendants keep
 * the viewport as their reference.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}

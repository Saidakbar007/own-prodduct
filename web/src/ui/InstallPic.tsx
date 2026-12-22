import { Icon } from './icons';

export type Pic = 'dots' | 'top' | 'share' | 'home' | 'toggle' | 'install' | 'icon';

const Share = () => <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 15V4m0 0L8.500 7.500M12 4l3.500 3.500M8 11H6v9h12v-9h-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Row = ({ on, children }: { on?: boolean; children?: React.ReactNode }) => <i className={on ? 'on' : ''}>{children}</i>;

/** Нарисованная подсказка к шагу установки. Слова рядом, поэтому для чтения с экрана она скрыта. */
export function InstallPic({ pic }: { pic: Pic }) {
  return (
    <span className={`ipic ${pic === 'top' ? 'dots top' : pic}`} aria-hidden="true">
      {(pic === 'dots' || pic === 'top') && <><u /><i className="on dots"><s /><s /><s /></i></>}
      {pic === 'share' && <><Row on><Share /></Row><Row /><Row /></>}
      {pic === 'home' && <><Row /><Row on><Icon n="plus" s={18} w={2.4} /></Row><Row /></>}
      {pic === 'install' && <><Row /><Row on><Icon n="phone" s={18} /></Row><Row /></>}
      {pic === 'toggle' && <><Row /><b><s /></b></>}
      {pic === 'icon' && <><em /><em /><em /><em /><img src="./icons/icon-192.png" alt="" width="34" height="34" /><em /></>}
    </span>
  );
}

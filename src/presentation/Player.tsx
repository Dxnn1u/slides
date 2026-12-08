import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronFirst, ChevronLast, ExternalLink, Grid2X2, Home, Maximize, Minimize, HelpCircle, X } from 'lucide-react';
import { PlaybackProvider, usePlayback } from './context';
import { PresentationStage } from './Stage';
import type { DeckDefinition } from './types';
import { sitePath } from '../paths';

export function IconButton({ label, children, onClick, disabled, secondary = false }: {
  label: string; children: ReactNode; onClick: () => void; disabled?: boolean; secondary?: boolean;
}) {
  return <button className="icon-button" data-secondary={secondary || undefined} aria-label={label} title={label} onClick={onClick} disabled={disabled}>{children}</button>;
}

export function Player({ deck, fresh }: { deck: DeckDefinition; fresh: boolean }) {
  const Provider = deck.Provider;
  return <PlaybackProvider deck={deck} fresh={fresh}>
    {Provider ? <Provider fresh={fresh}><PlayerView/></Provider> : <PlayerView/>}
  </PlaybackProvider>;
}

function PlayerView() {
  const runtime = usePlayback();
  const { deck, state, slide, index, actions } = runtime;
  const label = (english: string, chinese: string) => deck.language === 'en' ? english : chinese;
  const [menu, setMenu] = useState(false);
  const [help, setHelp] = useState(false);
  const [tools, setTools] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [ready, setReady] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const helpButton = useRef<HTMLButtonElement>(null);
  const revealTools = () => {
    setTools(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setTools(false), 3000);
  };
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { setFeedback(label('Use your browser to enter fullscreen.', '無法進入全螢幕，請使用瀏覽器的全螢幕功能。')); }
  };
  useEffect(() => { setReady(true); document.title = `${deck.title} · Slides`; }, [deck.title]);
  useEffect(() => {
    const changed = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', changed);
    revealTools();
    return () => { document.removeEventListener('fullscreenchange', changed); if (hideTimer.current) clearTimeout(hideTimer.current); };
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenu(false); setHelp(false); return; }
      if (menu || help || event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.defaultPrevented) return;
      const target = event.target as HTMLElement;
      if (target.closest('input,textarea,select,[contenteditable="true"]') || (event.key === ' ' && target.closest('button,a'))) return;
      const action = event.key === 'ArrowRight' || event.key === ' ' ? actions.next
        : event.key === 'ArrowLeft' ? actions.previous
        : event.key === 'PageDown' ? actions.nextSlide : event.key === 'PageUp' ? actions.previousSlide : null;
      if (action) { event.preventDefault(); action(); }
      if (event.key.toLowerCase() === 'f') { event.preventDefault(); void toggleFullscreen(); }
      if (event.key.toLowerCase() === 'o') { event.preventDefault(); menuButton.current?.focus(); setMenu(true); }
      if (event.key === '?') { event.preventDefault(); helpButton.current?.focus(); setHelp(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actions, menu, help]);
  const closeMenu = () => { setMenu(false); menuButton.current?.focus(); };
  const closeHelp = () => { setHelp(false); helpButton.current?.focus(); };

  return <MotionConfig reducedMotion="user"><div data-deck={deck.id} lang={deck.language}>
    <div className="presentation-player projection-app" data-ready={ready} onPointerMove={revealTools} onPointerDown={revealTools}>
      <PresentationStage/>
      <div className={`presentation-controls projection-controls ${tools || menu || help ? 'visible' : ''}`} onFocus={revealTools}>
        <a href={sitePath()} className="icon-button" aria-label={label('Home', '返回首頁')} title={label('Home', '返回首頁')}><Home size={20}/></a>
        <button className="icon-button" aria-label={label('Chapters and slides (O)', '章節與頁面（O）')} title={label('Chapters and slides (O)', '章節與頁面（O）')} ref={menuButton} onClick={() => setMenu(true)}><Grid2X2 size={20}/></button>
        <div className="control-divider"/>
        <IconButton label={label('Previous slide (Page Up)', '上一頁（Page Up）')} secondary onClick={actions.previousSlide} disabled={index === 0}><ChevronFirst size={20}/></IconButton>
        <IconButton label={label('Previous step (←)', '上一步（←）')} onClick={actions.previous} disabled={index === 0 && state.step === 0}><ArrowLeft size={22}/></IconButton>
        <div className="nav-position"><strong>{String(index + 1).padStart(2, '0')}</strong><span>/ {deck.slides.length}</span></div>
        <IconButton label={label('Next step (→ / Space)', '下一步（→ / Space）')} onClick={actions.next} disabled={index === deck.slides.length - 1 && state.step === slide.steps - 1}><ArrowRight size={22}/></IconButton>
        <IconButton label={label('Next slide (Page Down)', '下一頁（Page Down）')} secondary onClick={actions.nextSlide} disabled={index === deck.slides.length - 1}><ChevronLast size={20}/></IconButton>
        <div className="step-dots" aria-label={`${label('Step', '步驟')} ${state.step + 1} / ${slide.steps}`}>{Array.from({ length: slide.steps }, (_, i) => <span className={i <= state.step ? 'active' : ''} key={i}/>)}</div>
        <div className="control-divider"/>
        <IconButton label={fullscreen ? label('Exit fullscreen (F)', '離開全螢幕（F）') : label('Fullscreen (F)', '全螢幕（F）')} onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize size={20}/> : <Maximize size={20}/>}</IconButton>
        <button className="icon-button" aria-label={label('Help (?)', '操作說明（?）')} title={label('Help (?)', '操作說明（?）')} ref={helpButton} onClick={() => setHelp(true)}><HelpCircle size={20}/></button>
        {deck.Controls && <deck.Controls {...runtime}/>}
      </div>
      {feedback && <div role="status" className="player-feedback" onClick={() => setFeedback('')}>{feedback}</div>}
      {menu && <Modal closeLabel={label('Close', '關閉')} title={label('Chapters and slides', '章節與投影片')} onClose={closeMenu}>
        {deck.chapters && <div className="chapter-jumps">{deck.chapters.map(chapter => <button key={chapter.id} onClick={() => { actions.jump(chapter.slideId); closeMenu(); }}>{chapter.title}</button>)}</div>}
        <div className="slide-list">{deck.slides.map((item, i) => <button data-target={item.id} className={item.id === slide.id ? 'selected' : ''} aria-current={item.id === slide.id ? 'page' : undefined} key={item.id} onClick={() => { actions.jump(item.id); closeMenu(); }}>
          <span>{String(i + 1).padStart(2, '0')}</span><strong>{item.title}</strong>
        </button>)}</div>
      </Modal>}
      {help && <Modal closeLabel={label('Close', '關閉')} title={label('Presentation controls', '放映操作')} onClose={closeHelp}>
        <div className="shortcut-list">{[['→ / Space', label('Advance one step or slide', '下一個動畫步驟，完成後換頁')], ['←', label('Go back one step', '退回上一步')], ['Page Up / Page Down', label('Change slides', '直接切換整頁')], ['O', label('Chapters and slides', '章節與投影片')], ['F', label('Toggle fullscreen', '目前視窗全螢幕')], ['Esc', label('Close menu', '關閉選單')], ['?', label('Show help', '操作說明')]].map(([key, label]) => <div key={key}><kbd>{key}</kbd><span>{label}</span></div>)}</div>
        <p className="help-copy">{label('Refresh to resume. Open the deck from Home to start at the cover.', '重新整理會接續這個分頁的播放進度。從首頁再次開啟會從封面開始。')}</p>
        {deck.Help && <deck.Help/>}
        {deck.handout && <a className="handout-link" href={deck.handout.href} target="_blank" rel="noreferrer">{deck.handout.title}<ExternalLink size={16}/></a>}
        <button className="restart-button" onClick={() => { actions.restart(); closeHelp(); }}>{label('Start over', '從頭開始')}</button>
      </Modal>}
    </div>
  </div></MotionConfig>;
}

function Modal({ closeLabel, title, children, onClose }: { closeLabel: string; title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className="presentation-modal modal" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <header><h2>{title}</h2><IconButton label={closeLabel} onClick={onClose}><X size={23}/></IconButton></header>{children}
  </dialog>;
}

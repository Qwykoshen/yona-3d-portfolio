import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { contactMethods } from './contactMethods';
import './ContactSlips.css';

function ContactNote({ method, dismiss }) {
    const dialogRef = useRef(null);
    const [copyState, setCopyState] = useState('idle');
    const isWeChat = method.id === 'wechat';

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal(); // Native focus containment and inert background, including the canvas.
        // Consume the entire Escape press, including repeats, before the room's exit shortcut.
        const handleEscape = event => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            event.stopImmediatePropagation();
            if (event.type === 'keyup') dismiss();
        };
        window.addEventListener('keydown', handleEscape, true);
        window.addEventListener('keyup', handleEscape, true);
        return () => {
            window.removeEventListener('keydown', handleEscape, true);
            window.removeEventListener('keyup', handleEscape, true);
            dialog.close();
        };
    }, [dismiss]);

    async function copyId() {
        setCopyState('pending');
        try {
            await navigator.clipboard.writeText(method.detail);
            setCopyState('copied');
        } catch {
            setCopyState('manual');
        }
    }

    return (
        <dialog className="contact-note" ref={dialogRef} aria-labelledby="contact-note-title"
            onClick={event => { if (event.target === event.currentTarget) dismiss(); }}
            onCancel={event => { event.preventDefault(); dismiss(); }}>
            <article className="contact-note-paper">
                <h2 id="contact-note-title">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={method.icon} /></svg>
                    {method.label}
                </h2>
                <button type="button" className="contact-note-close" onClick={dismiss} aria-label="Close contact note">×</button>
                {isWeChat ? <>
                    <input type="text" value={method.detail} readOnly aria-label="WeChat ID"
                        onFocus={e => e.currentTarget.select()} onClick={e => e.currentTarget.select()} />
                    <button type="button" className="contact-note-action" disabled={copyState === 'pending'} onClick={copyId}>Copy WeChat ID</button>
                    <p role="status">{copyState === 'copied' ? 'WeChat ID copied.' : copyState === 'manual' ? 'Select the ID above and copy it manually.' : ''}</p>
                </> : <>
                    <p className="contact-note-detail">{method.detail}</p>
                    <a className="contact-note-action" href={method.href}>{method.id === 'email' ? 'Write an email' : 'Call this number'}</a>
                </>}
            </article>
        </dialog>
    );
}

export default function ContactSlips({ actions, onChoose }) {
    const [selected, setSelected] = useState(null);
    const dismiss = useCallback(() => setSelected(null), []);
    return <>
        {/* These are also the barrels' native activation targets. Only keyboard focus reveals one. */}
        {contactMethods.map(method => {
            const ref = el => { actions.current[method.id] = el; };
            return method.newTab ? (
                <a key={method.id} className="contact-sign-key" ref={ref} href={method.href} target="_blank" rel="noopener noreferrer" onClick={onChoose}>
                    {method.id === 'resume' ? 'Open my resume (PDF)' : 'Open GitHub'}
                </a>
            ) : (
                <button key={method.id} className="contact-sign-key" ref={ref} type="button" aria-haspopup="dialog"
                    onClick={() => { setSelected(method); onChoose(); }}>Open {method.label} note</button>
            );
        })}
        {selected && <ContactNote key={selected.id} method={selected} dismiss={dismiss} />}
    </>;
}

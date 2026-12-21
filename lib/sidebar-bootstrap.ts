/**
 * Inline skript v <head>: obnoví sbalený levý panel dřív, než se stránka
 * vykreslí, aby se obsah po hydrataci neposunul (CLS). Testuje se v
 * scripts/inline-script-tests.ts stejně jako LOCALE_BOOTSTRAP_SCRIPT.
 */
export const SIDEBAR_STORAGE_KEY = 'sh_sidebar_v1';
export const SIDEBAR_BOOTSTRAP_SCRIPT = `(()=>{try{if(localStorage.getItem(${JSON.stringify(SIDEBAR_STORAGE_KEY)})==="collapsed"){document.documentElement.dataset.sidebar="collapsed"}}catch{}})()`;

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@fontsource-variable/inter-tight/index.css";
import styles from "./site.module.css";
import profile from "../profile.json";
import { Canvas, type Art } from "./art";

gsap.registerPlugin(ScrollTrigger);
const langs = ["ja","en","fr"] as const;
type Lang = typeof langs[number];
type Link = { labelKey: string; url: string; label?: Partial<Record<Lang,string>> };
type Entry = { title: string; subtitle?: string; summary: string; role?: string; alt?: string };
type Work = {
    id: string; sourceLang?: Lang; text: Partial<Record<Lang,Entry>>;
    art: Art; links?: Link[]; tech?: string[]; period?: string;
};
type EventItem = { presenters?: string[]; month: string; name: string; url?: string };
declare const __WORKS__: Work[], __NAME__: string;
const works = __WORKS__, realName = __NAME__;
const handles = profile.handles;
const colors = { ja:"#55dfb1", en:"#60cefa", fr:"#b69bff" };
const names = { ja:"日本語", en:"English", fr:"Français" };
const words: Record<string,string[]> = {
    view:["作品を見る","View work","Voir les projets"],
    back:["先頭へ戻る","Back to top","Retour en haut"],
    menu:["一覧","Index","Sommaire"],
    prev:["前へ","Previous","Précédent"], next:["次へ","Next","Suivant"],
    close:["閉じる","Close","Fermer"], role:["担当","Role","Rôle"],
    events:["研究・展示実績","Talks & exhibitions","Présentations et expositions"],
    source:["原文","Original","Original"], slides:["公式資料","Official material","Documentation officielle"],
    repo:["GitHubでコードを見る","View code on GitHub","Voir le code sur GitHub"],
    sichi:["SICHI公式サイト","Official SICHI website","Site officiel de SICHI"],
    github:["GitHub","GitHub","GitHub"], atcoder:["AtCoder","AtCoder","AtCoder"],
    demo:["デモ動画","Demo video","Vidéo de démo"]
};
function initialLang(): Lang {
    try {
        const saved = localStorage.getItem("portfolio-lang") as Lang;
        if (langs.includes(saved)) return saved;
    } catch {}
    for (const tag of navigator.languages) {
        const l = tag.toLowerCase().split("-")[0] as Lang;
        if (langs.includes(l)) return l;
    }
    return "en";
}
function useQuery(query: string) {
    const [value,set] = useState(() => matchMedia(query).matches);
    useEffect(() => {
        const media = matchMedia(query);
        const update = () => set(media.matches);
        media.addEventListener("change",update);
        return () => media.removeEventListener("change",update);
    }, [query]);
    return value;
}
function App() {
    const [lang,language] = useState(initialLang);
    const [index,select] = useState(0);
    const [alias,changeAlias] = useState(0);
    const [reading,setReading] = useState(false);
    const small = useQuery("(max-width: 839px)");
    const still = useQuery("(prefers-reduced-motion: reduce)");
    const dialog = useRef<HTMLDialogElement>(null);
    const list = useRef<HTMLDivElement>(null);
    const top = useRef<HTMLElement>(null);
    const detail = useRef<HTMLElement>(null);
    const start = useRef<{x:number;y:number}|null>(null);
    const anchor = useRef<{el:Element; y:number}|null>(null);
    const tr = (key:string) => words[key]?.[langs.indexOf(lang)] ?? key;
    const work = works[index];
    const about = work.id === "about";
    const color = colors[lang];
    const current = (item: Work, key:keyof Entry) =>
        item.text[lang]?.[key] || item.text[item.sourceLang ?? "ja"]?.[key];
    function field(item: Work,key:keyof Entry) {
        const source = item.sourceLang ?? "ja";
        const value = current(item,key);
        if (!value || item.text[lang]?.[key]) return value;
        return <span lang={source}>{value} <small lang={lang}>({tr("source")} · {names[source]})</small></span>;
    }
    useEffect(() => {
        if (still) return;
        const timer = setInterval(() => changeAlias(n=>1-n),8000);
        return () => clearInterval(timer);
    },[still]);
    useLayoutEffect(() => {
        document.documentElement.lang = lang;
        if (anchor.current) {
            const {el,y} = anchor.current;
            window.scrollBy({top:el.getBoundingClientRect().top-y,behavior:"instant"});
            anchor.current = null;
        }
    },[lang]);
    useLayoutEffect(() => {
        if (!small && dialog.current?.open) {
            dialog.current.close();
            list.current?.querySelector<HTMLButtonElement>("button[aria-current]")?.focus();
        }
    },[small]);
    useEffect(() => {
        const observer = new IntersectionObserver(([e])=>setReading(e.intersectionRatio < .25), {threshold:[.25]});
        observer.observe(top.current!);
        return () => observer.disconnect();
    },[]);
    useLayoutEffect(() => {
        if (still) return;
        const ctx = gsap.context(() => {
            gsap.timeline({scrollTrigger:{trigger:top.current,start:"top top",end:"bottom top",scrub:true}})
                .to("." + styles.title,{scale:.22,xPercent:-34,y:() => innerHeight*.5,ease:"none"},0)
                .to("." + styles.title,{opacity:0,duration:.2},.3)
                .from("." + styles.panel,{y:32,opacity:0,duration:.28},.21);
        });
        return () => ctx.revert();
    },[still,small]);
    function choose(i:number, keyboard=false) {
        if (i<0 || i>=works.length) return;
        dialog.current?.close();
        select(i);
        requestAnimationFrame(() => {
            if (detail.current!.getBoundingClientRect().top < 0)
                detail.current!.scrollIntoView({behavior:"instant"});
            if (!small) {
                const row = list.current!.querySelectorAll("button")[i];
                if (keyboard) row.focus({preventScroll:true});
                row.scrollIntoView({block:"nearest",behavior:"instant"});
            }
        });
    }
    function workTitle(item: Work) {
        return <>{field(item,"title")}{current(item,"subtitle")?.trim() &&
            <span className={styles.subtitle}> - {field(item,"subtitle")}</span>}</>;
    }
    function rows() {
        return <div ref={list} className={styles.rows} onKeyDown={e=>{
            if (!small && ["ArrowUp","ArrowDown"].includes(e.key)) {
                e.preventDefault();
                choose(index+(e.key==="ArrowUp"?-1:1),true);
            }
        }}>
            {works.map((item,i)=><button key={item.id} aria-current={i===index || undefined}
                tabIndex={!small && index!==i ? -1 : 0} onClick={()=>choose(i)}>
                <code>{String(i).padStart(2,"0")}</code><span>{workTitle(item)}</span>
                <code>{item.period}</code>
            </button>)}
        </div>;
    }
    const links:Link[] = [...(work.links??[]),...(about?profile.social:[])];
    const tech = work.tech?.length ? <div className={styles.tech}>{work.tech.map(t=><code key={t}>{t}</code>)}</div> : null;
    return <div className={styles.site} style={{"--accent":color} as CSSProperties}>
        <header>
            <a href="#home" aria-label={tr("back")} className={styles.brand}>
                <svg width="42" height="32" viewBox="0 0 42 32" aria-hidden="true">
                    <path d="M1 16H6Q8 16 9 12L11 6Q13 1 14 8L17 25Q19 33 21 23L25 5Q27 -1 28 8L31 22Q32 26 34 20L35 17Q36 16 41 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/>
                </svg>
                <span style={{opacity:reading?1:0}}>{handles[0]}</span>
            </a>
            <nav aria-label="Language">
                {langs.map(l=><button key={l} lang={l} aria-label={names[l]} aria-pressed={lang===l}
                    onClick={()=>{
                        if (lang===l) return;
                        const el = Array.from(detail.current!.querySelectorAll("h2,p,article > div")).find(n=>n.getBoundingClientRect().bottom>88);
                        if (el && window.scrollY >= top.current!.offsetHeight) anchor.current={el,y:el.getBoundingClientRect().top};
                        language(l);
                        try {localStorage.setItem("portfolio-lang",l);} catch {}
                    }}>{small?l.toUpperCase():names[l]}</button>)}
            </nav>
        </header>
        <section id="home" ref={top} className={styles.hero}>
            <Canvas color={color} still={still}/>
            <h1 className={styles.title} aria-label={handles.join(" / ")}>
                {still?handles.map(h=><span key={h}>{h}</span>):<span key={alias} data-name={handles[alias]}>{handles[alias]}</span>}
            </h1>
            <a className={styles.down} href="#works">{tr("view")}<span aria-hidden="true">↓</span></a>
        </section>
        <main id="works" tabIndex={-1} ref={detail}>
            <div className={styles.panel}>
                {!small && <aside>{rows()}</aside>}
                <article>
                    <div className={styles.cover} key={"art"+index}
                        onTouchStart={e=>{start.current=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;}}
                        onTouchCancel={()=>start.current=null}
                        onTouchEnd={e=>{
                            if (!small || !start.current) return;
                            const dx=e.changedTouches[0].clientX-start.current.x;
                            const dy=e.changedTouches[0].clientY-start.current.y;
                            start.current=null;
                            if (Math.abs(dx)>Math.max(42,Math.abs(dy)*1.4)) choose(index-Math.sign(dx));
                        }}>
                        {work.art.image?<img src={import.meta.env.BASE_URL+work.art.image} alt={current(work,"alt")??""} lang={work.text[lang]?.alt?lang:work.sourceLang??"ja"}/>:<Canvas art={work.art} color={color} still={still}/>}
                    </div>
                    {small && <div className={styles.controls}>
                        <button aria-label={tr("prev")} disabled={!index} onClick={()=>choose(index-1)}>←</button>
                        <code>{index+1} / {works.length}</code>
                        <button aria-label={tr("next")} disabled={index===works.length-1} onClick={()=>choose(index+1)}>→</button>
                        <button onClick={()=>dialog.current!.showModal()}>☰　{tr("menu")}</button>
                    </div>}
                    <div className={styles.copy} key={index}>
                        <h2 aria-live="polite">{workTitle(work)}</h2>
                        {about && <div className={styles.names}>{handles.join(" / ")}{realName && <small>{realName}</small>}</div>}
                        {small && tech}
                        <p>{field(work,"summary")}</p>
                        {current(work,"role") && <p><b>{tr("role")}</b>　{field(work,"role")}</p>}
                        {!small && tech}
                        {about && profile.events.length>0 && <section><h3>{tr("events")}</h3>
                            {(profile.events as EventItem[]).map(event=>{
                                const people=event.presenters?.map(p=>p==="$self"?realName:p);
                                return <p key={event.month+event.name}><time>{event.month}</time>　{event.name}
                                    {people?.length && people.every(Boolean)?<small>{people.join(", ")}</small>:null}
                                    {event.url && <a href={event.url}>{tr("slides")} ↗</a>}</p>;
                            })}
                        </section>}
                        {links.length>0 && <div className={styles.links}>{links.map(link=>
                            <a href={link.url} key={link.url}>{link.label?.[lang]||tr(link.labelKey)} ↗</a>)}</div>}
                    </div>
                </article>
            </div>
        </main>
        <dialog aria-label={tr("menu")} ref={dialog} onClick={e=>{
            if (e.target===dialog.current && e.clientY<dialog.current.getBoundingClientRect().top) dialog.current.close();
        }}>
            <button onClick={()=>dialog.current!.close()}>{tr("close")}　×</button>
            {small && rows()}
        </dialog>
    </div>;
}
createRoot(document.getElementById("root")!).render(<App/>);


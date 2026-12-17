import { useEffect, useRef } from "react";

export type Art = { type: string; seed: number; image?: string };
const tau = Math.PI * 2;
const { sin, cos, exp } = Math;

export function Canvas({ art, color, still }: { art?: Art; color: string; still: boolean }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const time = useRef(0);
    useEffect(() => {
        const el = ref.current!;
        const ctx = el.getContext("2d")!;
        let frame = 0, visible = false, previous = 0, target = 0, hover = 0;
        function draw(now: number) {
            const w = el.clientWidth, h = el.clientHeight;
            if (!w || !h) return;
            const ratio = Math.min(devicePixelRatio, 2);
            if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
                el.width = Math.round(w * ratio);
                el.height = Math.round(h * ratio);
            }
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.clearRect(0, 0, w, h);
            time.current += Math.min(60, now - previous) * .00036;
            previous = now;
            hover += (target - hover) * .04;
            const t = still ? 0 : time.current + hover * .28;
            ctx.strokeStyle = ctx.fillStyle = color;
            if (!art) {
                const amp = Math.min(h * .32, w * .23);
                for (let i = 0; i < 49; i++) {
                    const k = i / 48;
                    ctx.beginPath();
                    ctx.lineWidth = i === 0 ? 1.4 : .78;
                    ctx.globalAlpha = i === 0 ? .98 : .16 + .43 * (1-k)**2;
                    for (let x = 0; x <= w+2; x += 2) {
                        const u = x / w;
                        const a = .19 + .04*sin(t) + k*.14;
                        const b = .79 + .035*cos(t) - k*.08;
                        const peak = (p: number, s: number) => exp(-(((u-p)/s)**2));
                        const y = .72*peak(a,.11) - .48*peak(a-.17,.1)
                            - .86*peak(b,.115) + .65*peak(b+.18,.115)
                            + .10*sin(u*13+t+k*3);
                        ctx.lineTo(x, h*.49 + amp*y*(1-.65*k));
                    }
                    ctx.stroke();
                }
            } else {
                ctx.scale(w/600,h/600);
                let seed = art.seed;
                const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
                ctx.fillStyle = "#121819";
                ctx.fillRect(0,0,600,600);
                ctx.fillStyle = color;
                ctx.globalAlpha = .94;
                if (art.type === "about") {
                    ctx.translate(300,300);
                    ctx.scale(.87,.87);
                    ctx.rotate(-.46);
                    for (let i=0; i<144; i++) {
                        const f = i/144;
                        ctx.beginPath();
                        ctx.globalAlpha = .26 + .6*f;
                        ctx.lineWidth = 1.2;
                        for (let j=0; j<=480; j++) {
                            const a = j/480*tau;
                            ctx.lineTo((180+92*f)*cos(a), (80+105*f)*sin(2*a + .44*f + .1*sin(t+seed)) + 36*cos(3*a+t*.25)*f);
                        }
                        ctx.stroke();
                    }
                } else if (art.type === "novellog") {
                    for (let x=60; x<=540; x+=20) {
                        const start=45+rand()*100;
                        for (let y=start; y<530; y+=14) {
                            const gap = 65*sin(x*.013+t)+290-y;
                            ctx.globalAlpha = (.4+.58*rand())*Math.min(1,Math.abs(gap)/85);
                            ctx.fillRect(x,y,9,5+rand()*8);
                            if (rand()>.64) ctx.fillRect(x+12,y,3,10);
                        }
                    }
                } else if (art.type === "sichi") {
                    for (let i=0;i<140;i++) {
                        ctx.beginPath();
                        for (let x=0;x<=600;x+=2) {
                            const offset=sin(x*.018+i*.049+t+seed)*sin(x*.005)*112;
                            ctx.lineTo(x,115+i*2.7+offset);
                        }
                        ctx.globalAlpha=.78;
                        ctx.stroke();
                    }
                } else {
                    ctx.translate(300,300);
                    for (let i=0;i<70;i++) {
                        ctx.rotate(.046+sin(t+seed)*.006);
                        ctx.strokeRect(-200+i,-200+i,400-i*2,400-i*2);
                    }
                }
                ctx.globalAlpha = .16;
                for (let i=0;i<12500;i++) ctx.fillRect(rand()*600,rand()*600,1,1);
            }
            if (!still) frame = requestAnimationFrame(draw);
        }
        function restart() {
            cancelAnimationFrame(frame);
            if (visible && !document.hidden) frame = requestAnimationFrame(draw);
        }
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            restart();
        });
        const resize = new ResizeObserver(restart);
        resize.observe(el);
        observer.observe(el);
        const move = (e: PointerEvent) => { target = e.clientX / innerWidth - .5; };
        window.addEventListener("pointermove", move);
        document.addEventListener("visibilitychange",restart);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            resize.disconnect();
            window.removeEventListener("pointermove",move);
            document.removeEventListener("visibilitychange",restart);
        };
    }, [art,color,still]);
    return <canvas ref={ref} aria-hidden="true" />;
}

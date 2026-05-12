import Link from "next/link";
import Image from "next/image";

const ENTRY_CARDS = [
  {
    href: "/flowers",
    title: "献一束花",
    desc: "在花墙上, 留一朵属于你的白菊或星星。",
  },
  {
    href: "/messages",
    title: "写下心里的话",
    desc: "文字, 也可以是一段语音。让大同听见。",
  },
  {
    href: "/memorabilia",
    title: "纪念品 · 交流",
    desc: "签名 CD, 演唱会票根, 歌迷自制周边。",
  },
];

const EPITAPH = "时间不会逝去, 像橙月一直挂在天空。";

const ALBUM_WALL = [
  { src: "/images/orange-moon.jpg",     name: "橙月",              year: "2008" },
  { src: "/images/wonderland.jpg",      name: "未来 · Wonderland", year: "2007" },
  { src: "/images/illustration.jpg",    name: "另一面的他",        year: "—"    },
  { src: "/images/dangerous-world.jpg", name: "危险世界",          year: "2012" },
  { src: "/images/portrait.jpg",        name: "他的样子",          year: "—"    },
];

export default function Home() {
  return (
    <div>
      {/* HERO ——————————————————————————————————————————————— */}
      <section className="relative isolate overflow-hidden">
        {/* 背景: 深暖渐变, 渐隐到主背景色 (#1A1715) */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: `linear-gradient(180deg,
              #0d0805 0%,
              #2a1a0e 25%,
              #4a2a18 55%,
              #2a1f17 85%,
              #1A1715 100%
            )`,
          }}
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pt-20 pb-32 sm:pt-28 sm:pb-40 lg:grid-cols-[1.1fr_1fr]">
          {/* 左: 文字 */}
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "0ms" }}
          >
            <p className="serif text-sm tracking-widest text-white/80">
              致 · 方大同
            </p>
            <h1 className="serif mt-3 text-5xl leading-tight text-white drop-shadow-md sm:text-7xl">
              因为你
              <br />
              而精彩
            </h1>
            <p className="mt-6 text-base text-white/90 sm:text-lg">
              <span>Khalil Fong</span>
              <span className="mx-2 text-white/50">·</span>
              <span>1983 — 2025</span>
            </p>
            <p className="mt-10 max-w-md serif text-base text-white/90 sm:text-lg">
              「{EPITAPH}」
            </p>
          </div>

          {/* 右: 浮起的《橙月》 */}
          <div
            className="relative mx-auto w-full max-w-md animate-fade-in-up"
            style={{ animationDelay: "300ms" }}
          >
            <div className="relative aspect-square overflow-hidden rounded-2xl shadow-[0_20px_60px_-10px_rgba(0,0,0,0.7)] ring-1 ring-white/10">
              <Image
                src="/images/orange-moon.jpg"
                alt="《橙月》专辑封面"
                fill
                priority
                sizes="(min-width: 1024px) 480px, (min-width: 640px) 70vw, 90vw"
                className="object-cover"
              />
            </div>
            <p className="mt-3 text-center text-xs text-white/60">
              《橙月》 · 2008
            </p>
          </div>
        </div>
      </section>

      {/* ENTRY CARDS ————————————————————————————————————————— */}
      <section className="mx-auto -mt-16 max-w-5xl px-6 pb-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {ENTRY_CARDS.map((c, i) => (
            <Link
              key={c.href}
              href={c.href}
              className="group animate-fade-in-up rounded-2xl border border-line bg-bg-elevated p-6 shadow-lg shadow-black/30 transition hover:-translate-y-0.5 hover:border-accent/40"
              style={{ animationDelay: `${500 + i * 180}ms` }}
            >
              <h2 className="serif text-xl text-ink group-hover:text-accent">
                {c.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {c.desc}
              </p>
              <span className="mt-4 inline-block text-xs text-accent">
                进入 →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ALBUM WALL ——————————————————————————————————————————— */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-8 flex items-end justify-between">
          <h2
            className="serif animate-fade-in-up text-2xl text-ink sm:text-3xl"
            style={{ animationDelay: "900ms" }}
          >
            他留下的
          </h2>
          <span
            className="animate-fade-in-up text-xs text-ink-soft"
            style={{ animationDelay: "900ms" }}
          >
            从《Wonderland》到《危险世界》, 他给了我们二十年的歌
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {ALBUM_WALL.map((a, i) => (
            <figure
              key={a.src}
              className="group animate-fade-in-up overflow-hidden rounded-xl border border-line bg-bg-elevated shadow-md shadow-black/20 transition hover:-translate-y-0.5"
              style={{ animationDelay: `${1100 + i * 120}ms` }}
            >
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={a.src}
                  alt={a.name}
                  fill
                  sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <figcaption className="px-3 py-3">
                <div className="serif text-sm text-ink">{a.name}</div>
                <div className="text-xs text-ink-soft">{a.year}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ABOUT ————————————————————————————————————————————— */}
      <section
        className="mx-auto max-w-3xl animate-fade-in-up px-6 pb-32"
        style={{ animationDelay: "1700ms" }}
      >
        <h2 className="serif text-2xl text-ink">关于这个网站</h2>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-soft">
          <p>这是一个由歌迷搭建的、非商业的、属于我们自己的纪念角落。</p>
          <p>
            网站底部 24 小时循环播放他的歌, 你可以献一朵花、留一句话、
            或在纪念品板块跟其他歌迷交流一张 CD、一张票根的故事。
          </p>
          <p className="text-xs text-ink-soft/70">
            专辑封面与歌曲版权均归原唱片公司所有,
            本站为非商业的歌迷自发纪念项目, 纪念品板块仅提供信息展示, 请自行核实交易方。
          </p>
        </div>
      </section>
    </div>
  );
}

// [TAXES] Green "One shop or five markets, same ledger." section.
// Left: heading + four numbers that count up (React Bits CountUp). Right: a dotted map of Nigeria's markets
// where the dotted routes draw themselves, the city dots pulse, and the dots light up around the mouse.
import { useId, useState } from "react";
import { motion } from "framer-motion";
import CountUp from "@/components/react-bits/count-up";
import { LEDGER_STATS } from "../content";
import Reveal from "./reveal";
import { H2 } from "./section-title";

// city positions on a 420 x 270 map
const CITIES = {
  kano: { x: 265, y: 23 },
  abuja: { x: 206, y: 115 },
  onitsha: { x: 180, y: 180 },
  lagos: { x: 92, y: 237 },
  aba: { x: 265, y: 238 },
};

// the dotted routes, in the order they draw
const ROUTES = [
  `M${CITIES.lagos.x},${CITIES.lagos.y} L${CITIES.onitsha.x},${CITIES.onitsha.y}`,
  `M${CITIES.onitsha.x},${CITIES.onitsha.y} L${CITIES.abuja.x},${CITIES.abuja.y} L${CITIES.kano.x},${CITIES.kano.y}`,
  `M${CITIES.onitsha.x},${CITIES.onitsha.y} L${CITIES.aba.x},${CITIES.aba.y}`,
];

function DotMap() {
  const id = useId();
  const [mouse, setMouse] = useState({ x: -200, y: -200 });

  return (
    <div
      className="relative mx-auto w-full max-w-115"
      onMouseMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        setMouse({
          x: ((event.clientX - box.left) / box.width) * 420,
          y: ((event.clientY - box.top) / box.height) * 270,
        });
      }}
      onMouseLeave={() => setMouse({ x: -200, y: -200 })}
    >
      <svg
        viewBox="0 0 420 270"
        className="w-full"
        role="img"
        aria-label="Map linking Lagos, Onitsha, Abuja, Kano and Aba"
      >
        <defs>
          <pattern
            id={`${id}-dots`}
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1.5" fill="white" />
          </pattern>
          <clipPath id={`${id}-shape`}>
            <ellipse cx="210" cy="135" rx="208" ry="134" />
          </clipPath>
          {/* the light around the mouse */}
          <radialGradient
            id={`${id}-glow`}
            gradientUnits="userSpaceOnUse"
            cx={mouse.x}
            cy={mouse.y}
            r="70"
          >
            <stop offset="0" stopColor="white" stopOpacity="1" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={`${id}-light`}>
            <rect width="420" height="270" fill={`url(#${id}-glow)`} />
          </mask>
          {/* masks that "draw" each dotted route */}
          {ROUTES.map((d, index) => (
            <mask key={d} id={`${id}-route-${index}`}>
              <motion.path
                d={d}
                fill="none"
                stroke="white"
                strokeWidth="8"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 1.1,
                  delay: 0.5 + index * 0.7,
                  ease: "easeInOut",
                }}
              />
            </mask>
          ))}
        </defs>

        <g clipPath={`url(#${id}-shape)`}>
          <motion.rect
            width="420"
            height="270"
            fill={`url(#${id}-dots)`}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 0.85 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2 }}
          />
          <rect
            width="420"
            height="270"
            fill={`url(#${id}-dots)`}
            mask={`url(#${id}-light)`}
            className="filter-[drop-shadow(0_0_3px_white)]"
          />
        </g>

        {ROUTES.map((d, index) => (
          <path
            key={d}
            d={d}
            fill="none"
            strokeWidth="1.4"
            strokeDasharray="2 4"
            className="stroke-[#CC5500]"
            mask={`url(#${id}-route-${index})`}
          />
        ))}

        {/* cities */}
        {[CITIES.kano, CITIES.lagos, CITIES.aba].map((city, index) => (
          <g key={index}>
            <motion.circle
              cx={city.x}
              cy={city.y}
              r="4"
              className="fill-[#CC5500]"
              animate={{ opacity: [0.6, 0, 0.6], scale: [1, 3.2, 1] }}
              style={{ transformOrigin: `${city.x}px ${city.y}px` }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                delay: index * 0.6,
              }}
            />
            <motion.circle
              cx={city.x}
              cy={city.y}
              r="4.5"
              className="fill-[#CC5500]"
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              style={{ transformOrigin: `${city.x}px ${city.y}px` }}
              transition={{ type: "spring", delay: 0.3 + index * 0.25 }}
            />
          </g>
        ))}
        <circle
          cx={CITIES.onitsha.x}
          cy={CITIES.onitsha.y}
          r="2.5"
          className="fill-[#CC5500]"
        />

        {/* names */}
        <g className="fill-white text-[12px] font-semibold" textAnchor="middle">
          <text x={CITIES.kano.x} y={CITIES.kano.y - 8}>
            Kano
          </text>
          <text x={CITIES.abuja.x} y={CITIES.abuja.y + 4}>
            Abuja
          </text>
          <text x={CITIES.onitsha.x} y={CITIES.onitsha.y - 6}>
            Onitsha
          </text>
          <text x={CITIES.lagos.x - 2} y={CITIES.lagos.y + 18}>
            Lagos
          </text>
          <text x={CITIES.aba.x} y={CITIES.aba.y + 18}>
            Aba
          </text>
        </g>
      </svg>
    </div>
  );
}

export default function LedgerSection() {
  return (
    <section className="scroll-mt-20 bg-[#12432A] px-5 py-16 text-text-inverse md:px-8 md:py-28">
      <div className="mx-auto grid max-w-300 items-center gap-12 lg:grid-cols-2 lg:gap-10">
        <div className="lg:pl-6">
          <Reveal>
            <h2 className={`${H2} max-w-120 text-text-inverse!`}>
              One shop or five markets, same ledger.
            </h2>
            <p className="mt-5 max-w-105 text-b1-medium text-text-secondary-inverse/90">
              Sell in Lagos, keep stock in Aba, send goods to Kano. Every
              location, transfer and payment lives in one place.
            </p>
          </Reveal>

          <dl className="mt-8 grid max-w-100 grid-cols-2 gap-x-6 gap-y-5 md:gap-x-8">
            {LEDGER_STATS.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 0.1} y={18}>
                <div className="border-t border-white/30 pt-4">
                  <dt className="sr-only">{stat.label}</dt>
                  <CountUp
                    to={stat.value}
                    prefix={stat.prefix}
                    duration={1.8}
                    className="block text-[34px] font-semibold leading-none tracking-[-0.04em]"
                  />
                  <dd className="mt-3 max-w-42.5 text-b3-regular text-text-secondary-inverse/80">
                    {stat.label}
                  </dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>

        <Reveal delay={0.1}>
          <DotMap />
        </Reveal>
      </div>
    </section>
  );
}

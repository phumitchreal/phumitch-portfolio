import SinnetIcon from "./SinnetIcon.tsx";
import { L, dicts } from "../i18n.ts";
import { defaultPartners, type DBPartner } from "../lib/portfolioData.ts";

const STUDIO = "https://sinnetstudio.xyz/";

function Logo({ partner }: { partner: DBPartner }) {
  if (!partner.image) return <span className="crew__mono">{partner.monogram || partner.name.slice(0, 2)}</span>;
  return (
    <>
      <img src={partner.image} alt="" width={32} height={32} className={partner.imageDark ? "crew__on-light" : ""} />
      {partner.imageDark && <img src={partner.imageDark} alt="" width={32} height={32} className="crew__on-dark" />}
    </>
  );
}

/** The studio Guitar works in, then partners and clients (edited in /admin). */
export default function HeroCrew({ partners }: { partners?: DBPartner[] }) {
  const list = (partners?.length ? partners : defaultPartners).filter((p) => !p.href?.includes("sinnetstudio.xyz"));
  return (
    <div className="crew">
      <div className="crew__group">
        <p className="crew__label"><L en="Team member at" th="ทีมงานของ" /></p>
        <a href={STUDIO} target="_blank" rel="noopener" className="crew__item crew__item--studio">
          <SinnetIcon className="crew__mark" />
          <span>SINNET</span>
        </a>
      </div>
      <div className="crew__group crew__group--partners">
        <p className="crew__label"><L en={dicts.en.home.agents} th={dicts.th.home.agents} /></p>
        <ul className="crew__list">
          {list.map((partner) => (
            <li key={partner.name}>
              {partner.href ? (
                <a href={partner.href} target="_blank" rel="noopener" className="crew__item">
                  <Logo partner={partner} /><span>{partner.name}</span>
                </a>
              ) : (
                <span className="crew__item"><Logo partner={partner} /><span>{partner.name}</span></span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

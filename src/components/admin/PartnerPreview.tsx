import type { DBPartner } from "../../lib/portfolioData.ts";

/** How partners look on the home page, on both themes at once. */
export default function PartnerPreview({ partners }: { partners: DBPartner[] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} data-theme={theme} className="adm-preview">
          <p className="text-[13px] text-fg-muted">{theme === "light" ? "ธีมสว่าง" : "ธีมมืด"}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {partners.map((partner, i) => {
              const logo = theme === "dark" ? partner.imageDark || partner.image : partner.image;
              return (
                <li key={i} className="flex items-center gap-2 text-[15px] font-bold text-fg">
                  {logo ? (
                    <img src={logo} alt="" width={24} height={24} className="size-6 object-contain" />
                  ) : (
                    <span className="text-[13px] text-fg-muted">{partner.monogram || partner.name.slice(0, 2)}</span>
                  )}
                  {partner.name}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

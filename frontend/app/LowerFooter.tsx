import {useSiteLang,SITE_LANGS,type Translation} from "./i18n";
const android = "https://play.google.com/store/apps/details?id=com.duolingo";
const ios =
  "https://itunes.apple.com/app/duolingo-learn-spanish-french/id570060128?mt=8";
export const stores = { ios, android };
function makeGroups(t:Translation){const groups: Record<string, [string, string][]> = {
  [t.footer.about]: [
    [t.footer.links.courses, "/welcome"],
    [t.footer.links.mission, "https://about.duolingo.com/"],
    [t.footer.links.approach, "https://about.duolingo.com/"],
    [t.footer.links.efficacy, "https://www.duolingo.com/efficacy"],
    [t.footer.links.handbook, "https://duolingo.com/handbook"],
    [t.footer.links.research, "https://research.duolingo.com/"],
    [t.footer.links.careers, "https://careers.duolingo.com/#careers"],
    [t.footer.links.store, "https://store.duolingo.com/"],
    [t.footer.links.press, "https://press.duolingo.com/"],
    [t.footer.links.investors, "https://investors.duolingo.com/"],
    [t.footer.links.contact, "https://about.duolingo.com/#contact"],
  ],
  [t.footer.products]: [
    [t.footer.links.zuolingo, "/"],
    [t.footer.links.schools, "https://schools.duolingo.com/"],
    [t.footer.links.det, "https://englishtest.duolingo.com/en"],
    [t.footer.links.podcast, "https://podcast.duolingo.com/"],
    [t.footer.links.business, "https://www.duolingo.com/business"],
    [t.footer.links.super, "https://www.duolingo.com/super"],
    [t.footer.links.gift, "https://www.duolingo.com/gift"],
    [t.footer.links.max, "https://blog.duolingo.com/duolingo-max/"],
  ],
  [t.footer.apps]: [
    [t.footer.links.android, android],
    [t.footer.links.ios, ios],
  ],
  [t.footer.help]: [
    [t.footer.links.faqs, "https://www.duolingo.com/help"],
    [t.footer.links.schoolFaqs, "https://duolingoschools.zendesk.com/hc/en-us"],
    [t.footer.links.detFaqs, "https://englishtest.duolingo.com/faq"],
    [t.footer.links.status, "https://status.duolingo.com"],
  ],
  [t.footer.privacy]: [
    [t.footer.links.guidelines, "https://www.duolingo.com/guidelines"],
    [t.footer.links.terms, "https://www.duolingo.com/terms"],
    [t.footer.links.privacyLink, "https://www.duolingo.com/privacy"],
    [
      t.footer.links.doNotSell,
      "https://about.duolingo.com/?dnsspi#dnsspi",
    ],
  ],
  [t.footer.social]: [
    [t.footer.links.blog, "https://blog.duolingo.com/"],
    ["Instagram", "https://www.instagram.com/duolingo"],
    ["TikTok", "https://www.tiktok.com/@duolingo"],
    ["Twitter", "https://twitter.com/duolingo"],
    ["YouTube", "https://www.youtube.com/user/duolingo"],
    ["LinkedIn", "https://www.linkedin.com/company/duolingo"],
  ],
};
return groups;}
export default function LowerFooter({
  onSoon,
}: {
  onSoon?: (feature: string) => void;
}) {
const {lang,setLang,t}=useSiteLang();const groups=makeGroups(t);
  return (
    <footer className="lower-footer">
      <nav className="foot-columns" aria-label="Footer">
        {[
          [t.footer.about],
          [t.footer.products],
          [t.footer.apps],
          [t.footer.help],
          [t.footer.privacy, t.footer.social],
        ].map((col) => (
          <div key={col[0]}>
            {col.map((group) => (
              <section key={group}>
                <h3>{group}</h3>
                <ul>
                  {groups[group].map(([name, href]) => (
                    <li key={name}>
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onSoon?.(name);
                        }}
                      >
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ))}
      </nav>
      <div className="foot-language">
        <nav aria-label="Site languages">
          <h3>{t.siteLang}:</h3>
          <ul>
            {SITE_LANGS.map(({code, label}) => (
              <li key={code}>
                <button type="button" aria-pressed={lang===code} onClick={()=>setLang(code)}>{label}</button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

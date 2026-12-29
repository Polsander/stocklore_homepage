/**
 * The visitor's answer: may this browser be remembered? (README › "The
 * permission bar".) The answer is one cookie, shared with the portal
 * (open_ims microservices/ims/server/src/utils/helpers/visitorCookie.ts):
 * a random id after "Allow", the word `no` after "No thanks", and no cookie at
 * all until one of them is pressed.
 */
const COOKIE = "stocklore_visitor";
const NO = "no";
/** Both are stated in the Privacy Policy, and the portal deletes what it stored after the first. */
const ALLOW_DAYS = 90;
const NO_DAYS = 180;

/** Global Privacy Control: the browser has already said no, for every site. */
const saysNo = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

const answer = (): string | undefined =>
  document.cookie
    .split("; ")
    .find((pair) => pair.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);

const remember = (value: string, days: number): void => {
  // Both sites share stocklore.app; anywhere else this build is opened, the cookie is that host's own.
  const domain = location.origin === import.meta.env.SITE ? `; Domain=${location.hostname}` : "";
  document.cookie = `${COOKIE}=${value}; Max-Age=${days * 86_400}; Path=/; SameSite=Lax; Secure${domain}`;
};

/** A version 7 UUID, the one shape of id the portal takes: the time, then random bits. */
const newId = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let time = Date.now();
  for (let i = 5; i >= 0; i--) {
    bytes[i] = time % 256;
    time = Math.floor(time / 256);
  }
  bytes[6] = 0x70 | (bytes[6] & 0x0f);
  bytes[8] = 0x80 | (bytes[8] & 0x3f);
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
};

/** The id this browser allowed, if it did. */
export const allowedId = (): string | undefined => {
  const held = answer();
  return saysNo || held === NO ? undefined : held;
};

/**
 * Show the bar until it is answered, and whenever "Privacy choices" is pressed.
 * `onAllow` gets a new id; `onWithdraw` gets the one that is no longer allowed.
 */
export const askVisitor = ({ onAllow, onWithdraw }: { onAllow: (id: string) => void; onWithdraw: (id: string) => void }): void => {
  const bar = document.querySelector<HTMLElement>("[data-visitor-bar]")!;
  const choices = document.querySelector<HTMLElement>("[data-privacy-choices]")!;
  const show = (open: boolean) => {
    bar.hidden = !open;
    // Whatever is scrolled or tabbed to stops above the bar, never behind it.
    document.documentElement.style.scrollPaddingBottom = open ? `${bar.offsetHeight}px` : "";
  };

  const decline = () => {
    const held = answer();
    remember(NO, NO_DAYS);
    if (held && held !== NO) onWithdraw(held);
  };
  const allow = () => {
    if (allowedId()) return; // pressed again: the same answer, and the same 90 days
    const id = newId();
    remember(id, ALLOW_DAYS);
    onAllow(id);
  };

  // A signal turned on after "Allow" takes it back.
  if (saysNo && answer() && answer() !== NO) decline();
  bar.dataset.visitorBar = saysNo ? "signal" : "ask";
  bar.addEventListener("click", ({ target }) => {
    const pressed = (target as Element).closest<HTMLElement>("[data-answer]")?.dataset.answer;
    if (!pressed) return;
    if (pressed === "allow") allow();
    if (pressed === "decline") decline();
    const hadFocus = bar.contains(document.activeElement);
    show(false);
    if (hadFocus && choices.dataset.opened) choices.focus();
  });
  choices.hidden = false;
  choices.addEventListener("click", () => {
    choices.dataset.opened = "true";
    show(true);
    bar.focus();
  });
  show(!saysNo && !answer());
};

export const GitHubIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.3 2.8.1 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.800 5.600-5.500 5.900.5.4.9 1 .9 2.200v3.300c0 .3.200.7.8.6A12 12 0 0 0 12 .5z" />
  </svg>
)
export const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M2 8h4.600v14H2zM4.300 1.500a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400zM9.500 8h4.400v2c.7-1.200 2.200-2.400 4.400-2.400 4.600 0 5.500 3 5.500 7V22h-4.600v-6.600c0-1.600 0-3.600-2.200-3.600s-2.600 1.700-2.600 3.500V22H9.500z" />
  </svg>
)
export const MailIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M1 4h22v2L12 13 1 6zM1 8.500l11 7 11-7V20H1z" />
  </svg>
)
export const ArrowIcon = () => (
  <svg viewBox="0 0 52 52" aria-hidden="true">
    <path d="M10 42L42 10M16 10H42V36" />
  </svg>
)
export const CrossIcon = () => (
  <svg viewBox="0 0 40 40" width="22" aria-hidden="true">
    <path d="M7 7L33 33M33 7L7 33" stroke="currentColor" strokeWidth="8" />
  </svg>
)
/** Nog's head on its own, sized by CSS. */
export const NogFace = ({ className, viewBox = '-125 -92 250 184' }: { className?: string; viewBox?: string }) => (
  <svg className={className} viewBox={viewBox} aria-hidden="true">
    <use href="#head" />
  </svg>
)

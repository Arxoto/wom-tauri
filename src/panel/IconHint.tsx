interface Props {
  children: React.ReactNode;
}

const IconSvg = ({ children }: Props) => (
  <svg
    className="inline-block size-4"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth="1"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

const IconPathDown = () => (
  <path d="M12,5V17.25L17.25,12L18,12.66L11.5,19.16L5,12.66L5.75,12L11,17.25V5H12Z" />
);
export const IconDown = () => (
  <IconSvg>
    <IconPathDown></IconPathDown>
  </IconSvg>
);

const IconPathLeft = () => (
  <path d="M19,13H6.75L12,18.25L11.34,19L4.84,12.5L11.34,6L12,6.75L6.75,12H19V13Z" />
);
export const IconLeft = () => (
  <IconSvg>
    <IconPathLeft></IconPathLeft>
  </IconSvg>
);

const IconPathRight = () => (
  <path d="M4,12H16.25L11,6.75L11.66,6L18.16,12.5L11.66,19L11,18.25L16.25,13H4V12Z" />
);
export const IconRight = () => (
  <IconSvg>
    <IconPathRight></IconPathRight>
  </IconSvg>
);

const IconPathUp = () => (
  <path d="M11,20V7.75L5.75,13L5,12.34L11.5,5.84L18,12.34L17.25,13L12,7.75V20H11Z" />
);
export const IconUp = () => (
  <IconSvg>
    <IconPathUp></IconPathUp>
  </IconSvg>
);

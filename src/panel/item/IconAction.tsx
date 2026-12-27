interface Props {
  children?: React.ReactNode;
}

const IconSvgAction = ({ children }: Props) => (
  <svg
    className="inline-block size-7 fill-current"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
  >
    {children}
  </svg>
);

const IconOpenPath = () => (
  <path d="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z" />
);
export const IconOpen = () => (
  <IconSvgAction>
    <IconOpenPath></IconOpenPath>
  </IconSvgAction>
);

const IconRevealPath = () => (
  <path d="M6.1,10L4,18V8H21A2,2 0 0,0 19,6H12L10,4H4A2,2 0 0,0 2,6V18A2,2 0 0,0 4,20H19C19.9,20 20.7,19.4 20.9,18.5L23.2,10H6.1M19,18H6L7.6,12H20.6L19,18Z" />
);
export const IconReveal = () => (
  <IconSvgAction>
    <IconRevealPath></IconRevealPath>
  </IconSvgAction>
);

const IconCopyPath = () => (
  <path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z" />
);
export const IconCopy = () => (
  <IconSvgAction>
    <IconCopyPath></IconCopyPath>
  </IconSvgAction>
);


const ACTION_ICON: Record<string, (() => React.JSX.Element) | undefined> = {
  Open: IconOpen,
  Reveal: IconReveal,
  Copy: IconCopy,
};

export const getActionIconFn = (innerType: string) => ACTION_ICON[innerType];


const IconSvgMove = ({ children }: Props) => (
  <svg
    className="inline-block size-6 fill-current"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
  >
    {children}
  </svg>
);

const IconMoveLeftPath = () => <path d="M14,7L9,12L14,17V7Z" />;
export const IconMoveLeft = () => (
  <IconSvgMove>
    <IconMoveLeftPath></IconMoveLeftPath>
  </IconSvgMove>
);

const IconMoveRightPath = () => <path d="M10,17L15,12L10,7V17Z" />;
export const IconMoveRight = () => (
  <IconSvgMove>
    <IconMoveRightPath></IconMoveRightPath>
  </IconSvgMove>
);

export const IconMoveEmpty = () => <IconSvgMove></IconSvgMove>;

interface Props {
  children: React.ReactNode;
}

const IconSvgType = ({ children }: Props) => (
  <svg
    className="size-8 fill-current"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
  >
    {children}
  </svg>
);

export const IconError = () => (
  <svg
    className="size-8 fill-current"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth="1"
    strokeLinejoin="round"
  >
    <path d="M11.5,4C6.81,4 3,7.81 3,12.5C3,17.19 6.81,21 11.5,21C16.19,21 20,17.19 20,12.5C20,7.81 16.19,4 11.5,4M11.5,3C16.75,3 21,7.25 21,12.5C21,17.75 16.75,22 11.5,22C6.25,22 2,17.75 2,12.5C2,7.25 6.25,3 11.5,3M11,17H12V19H11V17M11.5,6C13.43,6 15,7.57 15,9.5C15,10.4 14.3,11 13.56,11.68L12.63,12.58C12.04,13.25 11.97,14.53 12,14.97V15H11C11,14.95 10.9,13.04 11.87,11.92L12.9,10.93C13.5,10.4 14,9.95 14,9.5C14,8.12 12.88,7 11.5,7C10.12,7 9,8.12 9,9.5H8C8,7.57 9.57,6 11.5,6Z" />
  </svg>
);
// const IconErrorPath = () => (
//   <path d="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z" />
// );
// export const IconError = () => (
//   <IconSvgType>
//     <IconErrorPath></IconErrorPath>
//   </IconSvgType>
// );

const IconWebPath = () => (
  <path d="M16.36,14C16.44,13.34 16.5,12.68 16.5,12C16.5,11.32 16.44,10.66 16.36,10H19.74C19.9,10.64 20,11.31 20,12C20,12.69 19.9,13.36 19.74,14M14.59,19.56C15.19,18.45 15.65,17.25 15.97,16H18.92C17.96,17.65 16.43,18.93 14.59,19.56M14.34,14H9.66C9.56,13.34 9.5,12.68 9.5,12C9.5,11.32 9.56,10.65 9.66,10H14.34C14.43,10.65 14.5,11.32 14.5,12C14.5,12.68 14.43,13.34 14.34,14M12,19.96C11.17,18.76 10.5,17.43 10.09,16H13.91C13.5,17.43 12.83,18.76 12,19.96M8,8H5.08C6.03,6.34 7.57,5.06 9.4,4.44C8.8,5.55 8.35,6.75 8,8M5.08,16H8C8.35,17.25 8.8,18.45 9.4,19.56C7.57,18.93 6.03,17.65 5.08,16M4.26,14C4.1,13.36 4,12.69 4,12C4,11.31 4.1,10.64 4.26,10H7.64C7.56,10.66 7.5,11.32 7.5,12C7.5,12.68 7.56,13.34 7.64,14M12,4.03C12.83,5.23 13.5,6.57 13.91,8H10.09C10.5,6.57 11.17,5.23 12,4.03M18.92,8H15.97C15.65,6.75 15.19,5.55 14.59,4.44C16.43,5.07 17.96,6.34 18.92,8M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z" />
);
export const IconWeb = () => (
  <IconSvgType>
    <IconWebPath></IconWebPath>
  </IconSvgType>
);

const IconSnipPath = () => (
  <path d="M12.89,3L14.85,3.4L11.11,21L9.15,20.6L12.89,3M19.59,12L16,8.41V5.58L22.42,12L16,18.41V15.58L19.59,12M1.58,12L8,5.58V8.41L4.41,12L8,15.58V18.41L1.58,12Z" />
);
export const IconSnip = () => (
  <IconSvgType>
    <IconSnipPath></IconSnipPath>
  </IconSvgType>
);

const IconScanPath = () => (
  <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
);
export const IconScan = () => (
  <IconSvgType>
    <IconScanPath></IconScanPath>
  </IconSvgType>
);

const TYPE_ICON: Record<string, (() => React.JSX.Element) | undefined> = {
  Web: IconWeb,
  Snip: IconSnip,
  Scan: IconScan,
};

export const getTypeIconFn = (innerType: string) => TYPE_ICON[innerType];

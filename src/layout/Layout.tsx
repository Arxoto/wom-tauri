interface Props {
  children: React.ReactNode;
}

/** 注意高度必须一路 100% 中间不能有无高度的元素 */
export const Box = ({ children }: Props) => {
  return (
    <div className="flex h-full w-full flex-col flex-nowrap items-center justify-between overflow-hidden">
      {children}
    </div>
  );
};

/** 高度固定， flex-shrink 0 防止被压缩 */
export const Static = ({ children }: Props) => {
  return <div className="w-full shrink-0 overflow-hidden">{children}</div>;
};

/** 高度自适应， flex-grow 1 拉伸填满 */
export const Elastic = ({ children }: Props) => {
  return <div className="w-full grow overflow-hidden">{children}</div>;
};

/** 分割线 高度固定 */
export const Divider = () => {
  return (
    <div className="my-0.75 w-full shrink-0">
      <div className="h-px w-full bg-ds-outlinev"></div>
    </div>
  );
};

export const DividerReverse = () => {
  return (
    <div className="w-full shrink-0">
      <div className="h-0.5 w-full bg-transparent"></div>
      <div className="h-px w-full bg-ds-outlinev"></div>
      <div className="h-0.5 w-full bg-ds-surfaceh"></div>
    </div>
  );
};

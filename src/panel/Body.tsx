import { Item, ItemData } from "./item/Item";

const exampleActions: ItemData[] = [
  {
    innerType: "Web",
    name: "gg",
    desc: "http://example.com",
    actions: ["Open", "Copy"],
    actionIndex: 0,
  },
  {
    innerType: "Snip",
    name: "sss",
    desc: "qweqweqweqwewwwww =======================================================================",
    actions: ["Open"],
    actionIndex: 0,
  },
  {
    innerType: "Scan",
    name: "请问请问",
    desc: "dddddddddddddd",
    actions: ["Open", "Reveal", "Copy"],
    actionIndex: 1,
  },
  {
    innerType: "Scan",
    name: "qqqqq",
    desc: "阿松大阿松大阿松大",
    actions: ["Open", "Reveal", "Copy"],
    actionIndex: 2,
  },
  {
    innerType: "??",
    name: "zzzzzzzzzzzzzzzzz",
    desc: "xxxxxxxxxxx",
    actions: ["??"],
    actionIndex: 0,
  },
  {
    innerType: "??",
    name: "zzzzzzzzzzzzzzzzz",
    desc: "xxxxxxxxxxx ---------------------------------------------------------------------------------",
    actions: ["======"],
    actionIndex: 0,
  },
];

export const Body = () => {
  const ll = exampleActions;
  // const ll = [...exampleActions, ...exampleActions, ...exampleActions];
  return (
    <div className="h-full w-full overflow-x-hidden overflow-y-auto">
      {ll.map((item, index) => (
        <Item key={index} itemData={item}></Item>
      ))}
    </div>
  );
};

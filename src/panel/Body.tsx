import { Item, ItemData } from "./item/Item";

const exampleActions: ItemData[] = [
  {
    inner_type: "Web",
    name: "gg",
    desc: "http://example.com",
    actions: ["Open", "Copy"],
    action_index: 0,
  },
  {
    inner_type: "Snip",
    name: "sss",
    desc: "qweqweqweqwewwwww =======================================================================",
    actions: ["Open"],
    action_index: 0,
  },
  {
    inner_type: "Scan",
    name: "请问请问",
    desc: "dddddddddddddd",
    actions: ["Open", "Reveal", "Copy"],
    action_index: 1,
  },
  {
    inner_type: "Scan",
    name: "qqqqq",
    desc: "阿松大阿松大阿松大",
    actions: ["Open", "Reveal", "Copy"],
    action_index: 2,
  },
  {
    inner_type: "??",
    name: "zzzzzzzzzzzzzzzzz",
    desc: "xxxxxxxxxxx",
    actions: ["??"],
    action_index: 0,
  },
  {
    inner_type: "??",
    name: "zzzzzzzzzzzzzzzzz",
    desc: "xxxxxxxxxxx ---------------------------------------------------------------------------------",
    actions: ["======"],
    action_index: 0,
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

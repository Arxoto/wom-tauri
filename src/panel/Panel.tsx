import { ItemsInteraction } from "../ctx/Interaction";
import { Box, Divider, Elastic, Static } from "../layout/Layout";
import { Body } from "./Body";
import { Drag } from "./Drag";
import { Head } from "./Head";
import { Tail } from "./Tail";

export const Panel = () => {
  return (
    <ItemsInteraction>
      <Box>
        <Static>
          <Drag></Drag>
        </Static>
        <Static>
          <Head></Head>
        </Static>
        <Divider></Divider>
        <Elastic>
          <Body></Body>
        </Elastic>
        <Divider></Divider>
        <Static>
          <Tail></Tail>
        </Static>
      </Box>
    </ItemsInteraction>
  );
};

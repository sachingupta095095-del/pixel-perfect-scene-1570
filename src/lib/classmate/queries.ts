import { queryOptions } from "@tanstack/react-query";
import { getWorkspace } from "./data.functions";
export const workspaceOptions = () =>
  queryOptions({ queryKey: ["workspace"], queryFn: () => getWorkspace(), staleTime: 30000 });

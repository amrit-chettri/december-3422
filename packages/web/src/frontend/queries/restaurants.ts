import { useMutation, useQuery } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export const useRestaurants = (enabled = true) => useQuery({ ...orpc.restaurants.list.queryOptions(), enabled });
export const useCurrentRestaurant = () => useQuery({ ...orpc.restaurants.current.queryOptions(), refetchInterval: 15_000 });
export const useSelectRestaurant = () => useMutation(orpc.restaurants.select.mutationOptions());

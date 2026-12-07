import { FEATURES } from "./features";
import { kitchenShopsFeature } from "./kitchen-shops-feature";
import { ORIGIN_GUIDES } from "./origin-guides";
import { potteryFeature } from "./pottery-feature";
import { shoyuFeature } from "./shoyu-feature";
import { towelFeature } from "./towel-feature";

export const FEATURE_STORIES = [
  ...ORIGIN_GUIDES,
  towelFeature,
  shoyuFeature,
  potteryFeature,
  kitchenShopsFeature,
];

export const ALL_FEATURES = [...FEATURE_STORIES, ...FEATURES];
